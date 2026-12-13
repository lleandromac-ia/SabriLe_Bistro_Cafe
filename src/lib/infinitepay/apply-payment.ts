import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { broadcastOrderEvent, toOrderRealtimePayload } from "@/lib/orders/realtime";
import type { OrderStatus, PaymentStatus } from "@/lib/types/database";

export interface PaymentEventInput {
  orderNsu: string;
  invoiceSlug?: string | null;
  transactionNsu?: string | null;
  captureMethod?: string | null;
  receiptUrl?: string | null;
  event?: string | null;
}

function paymentStatusFromEvent(event?: string | null): PaymentStatus | null {
  if (event === "canceled") return "canceled";
  if (event === "refunded") return "refunded";
  if (event === "payment_failed") return "failed";
  if (event === "paid" || event === "settled") return "paid";
  return null;
}

export async function applyInfinitePayResult(
  input: PaymentEventInput,
  paid: boolean,
): Promise<{ found: boolean; updated: boolean; alreadyPaid: boolean }> {
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("id,status,payment_status")
    .eq("id", input.orderNsu)
    .maybeSingle();

  if (error || !order) {
    return { found: false, updated: false, alreadyPaid: false };
  }

  const alreadyPaid = order.payment_status === "paid";
  const nextPayment =
    paid ? "paid" : paymentStatusFromEvent(input.event) ?? order.payment_status ?? "pending";

  const patch: Record<string, unknown> = {
    payment_status: nextPayment,
  };
  if (input.invoiceSlug) patch.payment_invoice_slug = input.invoiceSlug;
  if (input.transactionNsu) patch.payment_transaction_nsu = input.transactionNsu;
  if (input.captureMethod) patch.payment_capture_method = input.captureMethod;
  if (input.receiptUrl) patch.payment_receipt_url = input.receiptUrl;

  let kitchenStatus = order.status as OrderStatus;
  if (paid && order.status === "aguardando_pagamento") {
    kitchenStatus = "novo";
    patch.status = "novo";
  }

  const { error: updateError } = await admin
    .from("orders")
    .update(patch)
    .eq("id", order.id);

  if (updateError) {
    console.error("applyInfinitePayResult", updateError);
    return { found: true, updated: false, alreadyPaid };
  }

  revalidatePath("/admin/pedidos");
  revalidatePath("/meus-pedidos");
  revalidatePath("/pedido/sucesso");
  if (paid && !alreadyPaid) {
    await broadcastOrderEvent(
      toOrderRealtimePayload(order.id, kitchenStatus, "update"),
    );
  }

  return { found: true, updated: true, alreadyPaid };
}
