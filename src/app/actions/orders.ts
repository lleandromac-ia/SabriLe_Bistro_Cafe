"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { checkoutSchema, type CheckoutFormData } from "@/lib/validations/checkout";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { maskCep, maskPhone } from "@/lib/utils/masks";
import type { OrderStatus } from "@/lib/types/database";
import {
  cashbackAvailableAt,
  computeCashbackEarned,
  roundMoney,
} from "@/lib/cashback/rules";
import {
  getCashbackSnapshotAction,
  upsertCustomerAction,
} from "@/app/actions/customer";
import type { StoredCustomer } from "@/lib/customer/storage";

export interface CartPayloadItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface CreatedOrderSummary {
  orderId: string;
  customerName: string;
  subtotal: number;
  cashbackApplied: number;
  cashbackEarned: number;
  total: number;
  customer: StoredCustomer | null;
  items: Array<{
    name: string;
    quantity: number;
    subtotal: number;
  }>;
}

export async function createOrderAction(
  formData: CheckoutFormData,
  cartItems: CartPayloadItem[],
  options?: { customerId?: string | null; applyCashback?: boolean },
): Promise<{ success: true; summary: CreatedOrderSummary } | { success: false; error: string }> {
  if (!cartItems.length) {
    return { success: false, error: "Seu carrinho está vazio." };
  }

  const parsed = checkoutSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: "Verifique os dados do formulário." };
  }

  const subtotal = roundMoney(
    cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
  );

  const customerResult = await upsertCustomerAction(
    parsed.data,
    options?.customerId,
  );
  const customer = customerResult.success ? customerResult.customer : null;

  let cashbackApplied = 0;
  if (options?.applyCashback && customer) {
    const snapshot = await getCashbackSnapshotAction(customer.id);
    cashbackApplied = roundMoney(Math.min(snapshot.available, subtotal));
  }

  const total = roundMoney(Math.max(0, subtotal - cashbackApplied));
  const cashbackEarned = computeCashbackEarned(subtotal);
  const availableAt = cashbackAvailableAt();
  const orderId = crypto.randomUUID();

  const notes = parsed.data.notes?.trim() || null;

  const baseOrder = {
    id: orderId,
    customer_name: parsed.data.customer_name.trim(),
    customer_phone: maskPhone(parsed.data.customer_phone),
    customer_email: parsed.data.customer_email.trim().toLowerCase(),
    cep: maskCep(parsed.data.cep),
    house_number: parsed.data.house_number.trim(),
    street: parsed.data.street.trim(),
    neighborhood: parsed.data.neighborhood.trim(),
    city: parsed.data.city.trim(),
    state: parsed.data.state.trim().toUpperCase(),
    complement: parsed.data.complement?.trim() || null,
    total,
    status: "novo",
  };

  const fullOrder = {
    ...baseOrder,
    customer_id: customer?.id ?? null,
    subtotal,
    cashback_earned: cashbackEarned,
    cashback_available_at: availableAt.toISOString(),
    cashback_applied: cashbackApplied,
    notes,
  };

  let writer;
  try {
    writer = createAdminClient();
  } catch {
    writer = await createClient();
  }

  const orderError = await insertOrderWithFallback(writer, fullOrder, baseOrder);

  if (orderError) {
    console.error(orderError);
    return {
      success: false,
      error:
        "Não foi possível registrar o pedido. Tente novamente em instantes.",
    };
  }

  const orderItems = cartItems.map((item) => ({
    order_id: orderId,
    menu_item_id: item.menuItemId,
    item_name: item.name,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    subtotal: roundMoney(item.unitPrice * item.quantity),
  }));

  const { error: itemsError } = await writer.from("order_items").insert(orderItems);

  if (itemsError) {
    console.error(itemsError);
    return {
      success: false,
      error: "Erro ao salvar os itens do pedido. Tente novamente.",
    };
  }

  return {
    success: true,
    summary: {
      orderId,
      customerName: parsed.data.customer_name.trim(),
      subtotal,
      cashbackApplied,
      cashbackEarned,
      total,
      customer,
      items: cartItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        subtotal: roundMoney(item.unitPrice * item.quantity),
      })),
    },
  };
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Não autorizado." };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    console.error(error);
    return { success: false, error: "Não foi possível atualizar o status." };
  }

  revalidatePath("/admin/pedidos");
  return { success: true };
}

function isMissingSchema(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    /Could not find/i.test(error.message ?? "") ||
    /schema cache/i.test(error.message ?? "")
  );
}

async function insertOrderWithFallback(
  writer: SupabaseClient,
  fullOrder: Record<string, unknown>,
  baseOrder: Record<string, unknown>,
) {
  const first = await writer.from("orders").insert(fullOrder);
  if (!first.error) return null;
  if (!isMissingSchema(first.error)) return first.error;

  const withoutNotes = { ...fullOrder };
  delete withoutNotes.notes;
  const mid = await writer.from("orders").insert(withoutNotes);
  if (!mid.error) return null;
  if (!isMissingSchema(mid.error)) return mid.error;

  console.warn(
    "Colunas extras ausentes — gravando pedido no formato básico.",
    first.error.message,
  );
  const second = await writer.from("orders").insert(baseOrder);
  return second.error;
}