import { createClient } from "@/lib/supabase/server";
import type { MenuItem } from "@/lib/types/database";

export async function getActiveMenuItems(): Promise<MenuItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("active", true)
    .order("category")
    .order("name");

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as MenuItem[];
}

export async function getAllMenuItemsAdmin(): Promise<MenuItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("category")
    .order("name");

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as MenuItem[];
}