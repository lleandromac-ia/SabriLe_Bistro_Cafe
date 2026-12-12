import { io } from "next/cache";
import { MenuCatalog } from "@/components/menu/menu-catalog";
import { getActiveMenuItems } from "@/lib/data/menu";
import type { MenuItem } from "@/lib/types/database";

export async function MenuSection() {
  await io();
  let items: MenuItem[] = [];
  let configError = false;

  try {
    items = await getActiveMenuItems();
  } catch {
    configError = true;
  }

  if (configError) {
    return (
      <div className="rounded-2xl border border-red-300/50 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Configuração pendente</p>
        <p className="mt-1 text-sm">
          Crie o arquivo `.env.local` com as chaves do Supabase e execute o SQL
          em `supabase/schema.sql`.
        </p>
      </div>
    );
  }

  return <MenuCatalog items={items} />;
}