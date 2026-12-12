"use server";

import { revalidatePath } from "next/cache";
import {
  menuItemSchema,
  type MenuItemFormData,
} from "@/lib/validations/menu-item";
import { createClient } from "@/lib/supabase/server";
import { parsePriceInput } from "@/lib/utils/currency";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autorizado");
  return supabase;
}

function toDbPayload(data: MenuItemFormData) {
  return {
    name: data.name.trim(),
    description: data.description?.trim() || null,
    price: parsePriceInput(data.price),
    category: data.category,
    image_url: data.image_url?.trim() || null,
    active: data.active,
  };
}

export async function createMenuItemAction(
  form: MenuItemFormData,
): Promise<{ success: boolean; error?: string }> {
  const parsed = menuItemSchema.safeParse(form);
  if (!parsed.success) {
    return { success: false, error: "Dados inválidos." };
  }

  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("menu_items")
      .insert(toDbPayload(parsed.data));

    if (error) {
      console.error(error);
      return { success: false, error: "Erro ao cadastrar item." };
    }

    revalidatePath("/");
    revalidatePath("/admin/cardapio");
    return { success: true };
  } catch {
    return { success: false, error: "Não autorizado." };
  }
}

export async function updateMenuItemAction(
  id: string,
  form: MenuItemFormData,
): Promise<{ success: boolean; error?: string }> {
  const parsed = menuItemSchema.safeParse(form);
  if (!parsed.success) {
    return { success: false, error: "Dados inválidos." };
  }

  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("menu_items")
      .update(toDbPayload(parsed.data))
      .eq("id", id);

    if (error) {
      console.error(error);
      return { success: false, error: "Erro ao atualizar item." };
    }

    revalidatePath("/");
    revalidatePath("/admin/cardapio");
    return { success: true };
  } catch {
    return { success: false, error: "Não autorizado." };
  }
}

export async function deleteMenuItemAction(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("menu_items").delete().eq("id", id);

    if (error) {
      console.error(error);
      return { success: false, error: "Erro ao excluir item." };
    }

    revalidatePath("/");
    revalidatePath("/admin/cardapio");
    return { success: true };
  } catch {
    return { success: false, error: "Não autorizado." };
  }
}