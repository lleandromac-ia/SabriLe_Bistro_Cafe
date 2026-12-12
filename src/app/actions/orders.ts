"use server";

import { revalidatePath } from "next/cache";
import { checkoutSchema, type CheckoutFormData } from "@/lib/validations/checkout";
import { createClient } from "@/lib/supabase/server";
import { maskCep, maskPhone } from "@/lib/utils/masks";
import type { OrderStatus } from "@/lib/types/database";

export interface CartPayloadItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface CreatedOrderSummary {
  orderId: string;
  customerName: string;
  total: number;
  items: Array<{
    name: string;
    quantity: number;
    subtotal: number;
  }>;
}

export async function createOrderAction(
  formData: CheckoutFormData,
  cartItems: CartPayloadItem[],
): Promise<{ success: true; summary: CreatedOrderSummary } | { success: false; error: string }> {
  if (!cartItems.length) {
    return { success: false, error: "Seu carrinho está vazio." };
  }

  const parsed = checkoutSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: "Verifique os dados do formulário." };
  }

  const total = cartItems.reduce(
    (acc, item) => acc + item.unitPrice * item.quantity,
    0,
  );

  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_name: parsed.data.customer_name.trim(),
      customer_phone: maskPhone(parsed.data.customer_phone),
      customer_email: parsed.data.customer_email.trim().toLowerCase(),
      cep: maskCep(parsed.data.cep),
      house_number: parsed.data.house_number.trim(),
      total,
      status: "novo",
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error(orderError);
    return {
      success: false,
      error:
        "Não foi possível registrar o pedido. Tente novamente em instantes.",
    };
  }

  const orderItems = cartItems.map((item) => ({
    order_id: order.id,
    menu_item_id: item.menuItemId,
    item_name: item.name,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    subtotal: item.unitPrice * item.quantity,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    console.error(itemsError);
    await supabase.from("orders").delete().eq("id", order.id);
    return {
      success: false,
      error: "Erro ao salvar os itens do pedido. Tente novamente.",
    };
  }

  return {
    success: true,
    summary: {
      orderId: order.id,
      customerName: parsed.data.customer_name.trim(),
      total,
      items: cartItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        subtotal: item.unitPrice * item.quantity,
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