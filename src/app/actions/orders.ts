"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { checkoutSchema, type CheckoutFormData } from "@/lib/validations/checkout";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { broadcastOrderEvent, toOrderRealtimePayload } from "@/lib/orders/realtime";
import {
  createInfinitePayCheckoutLink,
} from "@/lib/infinitepay/client";
import { getCustomerOrigin } from "@/lib/infinitepay/origin";
import { applyInfinitePayResult } from "@/lib/infinitepay/apply-payment";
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
  checkoutUrl: string | null;
  paymentStatus: "pending" | "paid";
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
    status: "aguardando_pagamento" as const,
  };

  const fullOrder: Record<string, unknown> = {
    ...baseOrder,
    customer_id: customer?.id ?? null,
    subtotal,
    cashback_earned: cashbackEarned,
    cashback_available_at: availableAt.toISOString(),
    cashback_applied: cashbackApplied,
    notes,
    payment_status: "pending",
  };

  // Pedidos públicos usam a chave anon: o SQL atual dá INSERT a anon,
  // mas não a service_role (42501 no PostgREST).
  const writer = await createClient();

  const orderError = await insertOrderAdaptive(writer, fullOrder);

  if (orderError) {
    console.error(orderError);
    return {
      success: false,
      error: describeDbError(orderError),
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
      error: describeDbError(itemsError),
    };
  }

  revalidatePath("/admin/pedidos");

  const summaryItems = cartItems.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    subtotal: roundMoney(item.unitPrice * item.quantity),
  }));

  if (total < 1) {
    await applyInfinitePayResult({ orderNsu: orderId, event: "paid" }, true);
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
        checkoutUrl: null,
        paymentStatus: "paid",
        items: summaryItems,
      },
    };
  }

  const origin = await getCustomerOrigin();
  const link = await createInfinitePayCheckoutLink({
    orderId,
    items: cartItems,
    total,
    form: parsed.data,
    redirectUrl: `${origin}/pedido/sucesso`,
  });

  if (!link.success) {
    return { success: false, error: link.error };
  }

  try {
    const admin = createAdminClient();
    await admin
      .from("orders")
      .update({
        payment_checkout_url: link.result.url,
        payment_invoice_slug: link.result.slug ?? null,
      })
      .eq("id", orderId);
  } catch (error) {
    console.error("Não foi possível gravar a URL do checkout", error);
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
      checkoutUrl: link.result.url,
      paymentStatus: "pending",
      items: summaryItems,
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
  await broadcastOrderEvent(toOrderRealtimePayload(orderId, status, "update"));
  return { success: true };
}

function missingColumnName(message?: string) {
  return message?.match(/Could not find the '([^']+)' column/)?.[1] ?? null;
}

function describeDbError(error: { code?: string; message?: string }) {
  if (error.code === "42501") {
    return "Sem permissão para gravar o pedido. Rode supabase/grants-fix.sql no SQL Editor.";
  }
  if (error.code === "PGRST205") {
    return "O banco está desatualizado. Rode supabase/customers-cashback.sql no SQL Editor.";
  }
  if (error.message?.includes("payment_status") || error.message?.includes("aguardando_pagamento")) {
    return "O banco precisa do checkout Infinite Pay. Rode supabase/infinitepay.sql no SQL Editor.";
  }
  if (error.code === "23503") {
    return "Um item do carrinho não existe mais no cardápio. Atualize a página e tente de novo.";
  }
  return error.message
    ? `Não foi possível registrar o pedido: ${error.message}`
    : "Não foi possível registrar o pedido. Tente novamente em instantes.";
}

const OPTIONAL_ORDER_COLUMNS = [
  "customer_id",
  "subtotal",
  "cashback_earned",
  "cashback_available_at",
  "cashback_applied",
  "notes",
  "payment_status",
  "payment_checkout_url",
  "payment_invoice_slug",
  "payment_transaction_nsu",
  "payment_capture_method",
  "payment_receipt_url",
] as const;

async function insertOrderAdaptive(
  writer: SupabaseClient,
  payload: Record<string, unknown>,
) {
  const current = { ...payload };
  for (let i = 0; i < 16; i++) {
    const { error } = await writer.from("orders").insert(current);
    if (!error) return null;

    if (
      error.code === "23514" &&
      current.status === "aguardando_pagamento"
    ) {
      current.status = "novo";
      continue;
    }

    const column =
      missingColumnName(error.message) ??
      OPTIONAL_ORDER_COLUMNS.find((name) => name in current);

    if (column && column in current && (error.code === "PGRST204" || missingColumnName(error.message))) {
      delete current[column];
      continue;
    }
    return error;
  }
  return { message: "Não foi possível gravar o pedido com o schema atual." };
}