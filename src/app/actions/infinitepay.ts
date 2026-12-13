"use server";

import { io } from "next/cache";
import { checkInfinitePayPayment } from "@/lib/infinitepay/client";
import { applyInfinitePayResult } from "@/lib/infinitepay/apply-payment";
import { createAdminClient } from "@/lib/supabase/admin";
import { toTrackedOrder, type TrackedOrder } from "@/lib/orders/code";
import type { OrderItem, OrderWithItems } from "@/lib/types/database";

export interface PaymentReturnParams {
  orderNsu?: string | null;
  transactionNsu?: string | null;
  slug?: string | null;
  captureMethod?: string | null;
  receiptUrl?: string | null;
}

export async function confirmInfinitePayReturnAction(
  params: PaymentReturnParams,
): Promise<{
  paid: boolean;
  order: TrackedOrder | null;
}> {
  const orderNsu = params.orderNsu?.trim();
  if (!orderNsu) {
    return { paid: false, order: null };
  }

  try {
    await io();
    const check = await checkInfinitePayPayment({
      orderNsu,
      transactionNsu: params.transactionNsu,
      slug: params.slug,
    });

    if (check.paid) {
      await applyInfinitePayResult(
        {
          orderNsu,
          invoiceSlug: params.slug,
          transactionNsu: params.transactionNsu,
          captureMethod: params.captureMethod ?? check.capture_method,
          receiptUrl: params.receiptUrl,
          event: "paid",
        },
        true,
      );
    }

    const order = await loadOrderByNsu(orderNsu);
    return {
      paid: check.paid || order?.paymentStatus === "paid",
      order,
    };
  } catch (error) {
    console.error("confirmInfinitePayReturnAction", error);
    const order = await loadOrderByNsu(orderNsu);
    return { paid: order?.paymentStatus === "paid", order };
  }
}

async function loadOrderByNsu(orderId: string): Promise<TrackedOrder | null> {
  try {
    const admin = createAdminClient();
    const { data: order } = await admin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();
    if (!order) return null;
    const { data: items } = await admin
      .from("order_items")
      .select("*")
      .eq("order_id", orderId);
    return toTrackedOrder({
      ...order,
      order_items: (items ?? []) as OrderItem[],
    } as OrderWithItems);
  } catch {
    return null;
  }
}
