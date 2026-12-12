import { createClient } from "@/lib/supabase/server";
import type { OrderItem, OrderWithItems } from "@/lib/types/database";

export async function getOrdersForAdmin(): Promise<OrderWithItems[]> {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !orders?.length) {
    if (error) console.error(error);
    return [];
  }

  const ids = orders.map((o) => o.id);
  const { data: items, error: itemsError } = await supabase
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