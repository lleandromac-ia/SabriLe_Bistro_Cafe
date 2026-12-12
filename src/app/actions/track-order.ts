"use server";

import { io } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  isUuid,
  normalizeOrderCode,
  toTrackedOrder,
  uuidPrefixRange,
  type TrackedOrder,
} from "@/lib/orders/code";
import type { OrderWithItems } from "@/lib/types/database";

export type { TrackedOrder };

async function ordersClient() {
  try {
    return createAdminClient();
  } catch {
    return await createClient();
  }
}

export async function getOrderByCodeAction(
  rawCode: string,
): Promise<{ success: true; order: TrackedOrder } | { success: false; error: string }> {
  await io();
  const code = normalizeOrderCode(rawCode);
  if (code.length < 8) {
    return {
      success: false,
      error: "Digite o código do pedido com 8 caracteres (ex.: #1964c008).",
    };
  }

  const client = await ordersClient();
  let orderRow: Record<string, unknown> | null = null;

  const trimmed = rawCode.trim();
  if (isUuid(trimmed)) {
    const { data } = await client
      .from("orders")
      .select("*")
      .eq("id", trimmed)
      .maybeSingle();
    orderRow = data;
  }

  if (!orderRow) {
    const { from, to } = uuidPrefixRange(code);
    const { data, error } = await client
      .from("orders")
      .select("*")
      .gte("id", from)
      .lte("id", to)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error(error);
      return {
        success: false,
        error: "Não foi possível consultar o pedido agora. Tente de novo.",
      };
    }
    orderRow = data?.[0] ?? null;
  }

  if (!orderRow) {
    return {
      success: false,
      error: "Não encontramos um pedido com esse código. Confira o # e tente novamente.",
    };
  }

  const { data: items } = await client
    .from("order_items")
    .select("*")
    .eq("order_id", String(orderRow.id));

  const order = {
    ...orderRow,
    order_items: items ?? [],
  } as OrderWithItems;

  return { success: true, order: toTrackedOrder(order) };
}
