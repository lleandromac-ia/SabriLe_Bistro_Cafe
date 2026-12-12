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

  const tabs: { id: Tab; label: string; emoji: string }[] = [
    { id: "prato", label: "Pratos", emoji: "🍽️" },
    { id: "bebida", label: "Bebidas", emoji: "☕" },
  ];

  return (
    <div className="space-y-7">
      <div className="sticky top-[calc(env(safe-area-inset-top)+3.4rem)] z-20 flex gap-2 rounded-2xl border border-brand-accent/20 bg-gradient-to-r from-white to-orange-50/95 p-1.5 shadow-inner backdrop-blur-md md:static md:top-auto">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                active
                  ? "bg-gradient-to-br from-brand to-brand-dark text-white shadow-lg shadow-brand/30"
                  : "text-neutral-600 hover:bg-white/80 hover:text-brand-deep"
              }`}
            >
              <span aria-hidden>{t.emoji}</span>
              {t.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-brand-accent/40 bg-white/70 p-12 text-center">
          <p className="text-lg font-semibold text-brand-deep">
            Nenhum item nesta categoria ainda
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            Volte em breve — o chef está preparando novidades.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}