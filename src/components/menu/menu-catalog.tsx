"use client";

import { useMemo, useState } from "react";
import type { MenuItem } from "@/lib/types/database";
import { MenuItemCard } from "@/components/menu/menu-item-card";

type Tab = "prato" | "bebida";

export function MenuCatalog({ items }: { items: MenuItem[] }) {
  const [tab, setTab] = useState<Tab>("prato");

  const filtered = useMemo(
    () => items.filter((item) => item.category === tab),
    [items, tab],
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "prato", label: "Pratos" },
    { id: "bebida", label: "Bebidas" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 rounded-2xl bg-neutral-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-white text-brand shadow-sm"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <p className="text-neutral-600">
            Nenhum item cadastrado ainda nesta categoria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}