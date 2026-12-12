"use server";

import { io } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { OrderItem, OrderWithItems } from "@/lib/types/database";

export async function getMyOrdersAction(
  email: string,
  customerId?: string | null,
): Promise<OrderWithItems[]> {
  await io();
  const normalized = email.trim().toLowerCase();
  if (!normalized && !customerId) return [];

  let client;
  try {
    client = createAdminClient();
  } catch {
    client = await createClient();
  }

  let query = client.from("orders").select("*").order("created_at", {
    ascending: false,
  });

  if (customerId && normalized) {
    query = query.or(`customer_id.eq.${customerId},customer_email.eq.${normalized}`);
  } else if (customerId) {
    query = query.eq("customer_id", customerId);
  } else {
    query = query.eq("customer_email", normalized);
  }

  const { data: orders, error } = await query;
  if (error || !orders?.length) {
    if (error) console.error(error);
    return [];
  }

  const ids = orders.map((o) => o.id);
  const { data: items, error: itemsError } = await client
    .from("order_items")
    .select("*")
    .in("order_id", ids);

  if (itemsError) {
    console.error(itemsError);
    return orders.map((o) => ({ ...o, order_items: [] })) as OrderWithItems[];
  }

  const byOrder = new Map<string, OrderItem[]>();
  (items ?? []).forEach((item) => {
    const list = byOrder.get(item.order_id) ?? [];
    list.push(item as OrderItem);
    byOrder.set(item.order_id, list);
  });

  return orders.map((order) => ({
    ...order,
    order_items: byOrder.get(order.id) ?? [],
  })) as OrderWithItems[];
}