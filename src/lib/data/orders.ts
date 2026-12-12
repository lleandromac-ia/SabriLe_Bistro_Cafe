import { createClient } from "@/lib/supabase/server";
import type { OrderItem, OrderWithItems } from "@/lib/types/database";

function attachItems(
  orders: Array<Record<string, unknown>>,
  items: OrderItem[] | null,
): OrderWithItems[] {
  const byOrder = new Map<string, OrderItem[]>();
  (items ?? []).forEach((item) => {
    const list = byOrder.get(item.order_id) ?? [];
    list.push(item);
    byOrder.set(item.order_id, list);
  });

  return orders.map((order) => ({
    ...order,
    order_items: byOrder.get(String(order.id)) ?? [],
  })) as OrderWithItems[];
}

export async function getOrdersForAdmin(): Promise<OrderWithItems[]> {
  const result = await fetchOrdersForAdmin();
  return result.orders;
}

export async function fetchOrdersForAdmin(): Promise<{
  ok: boolean;
  orders: OrderWithItems[];
}> {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return { ok: false, orders: [] };
  }

  if (!orders?.length) {
    return { ok: true, orders: [] };
  }

  const ids = orders.map((o) => o.id);
  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", ids);

  if (itemsError) {
    console.error(itemsError);
    return {
      ok: true,
      orders: attachItems(orders, []),
    };
  }

  return {
    ok: true,
    orders: attachItems(orders, (items ?? []) as OrderItem[]),
  };
}
