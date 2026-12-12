"use server";

import { fetchOrdersForAdmin } from "@/lib/data/orders";
import { createClient } from "@/lib/supabase/server";
import type { OrderWithItems } from "@/lib/types/database";

export async function getAdminOrdersAction(): Promise<
  { success: true; orders: OrderWithItems[] } | { success: false }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false };

  const result = await fetchOrdersForAdmin();
  if (!result.ok) return { success: false };
  return { success: true, orders: result.orders };
}
