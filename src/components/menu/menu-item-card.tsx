"use client";

import Image from "next/image";
import { useState } from "react";
import type { MenuItem } from "@/lib/types/database";
import { formatBRL } from "@/lib/utils/currency";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { lines, addItem, setQuantity } = useCart();
  const line = lines.find((l) => l.menuItemId === item.id);
  const quantity = line?.quantity ?? 0;
  const [imageError, setImageError] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_12px_40px_rgba(121,43,22,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(234,29,44,0.18)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-brand-deep/30 via-brand-warm/20 to-brand-accent/30">
        {item.image_url && !imageError ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_30%_20%,#ce914833,transparent),linear-gradient(135deg,#fff9f5,#fde8d8)] p-4 text-center">
            <span className="text-4xl drop-shadow-sm" aria-hidden>
              {item.category === "bebida" ? "☕" : "🍽️"}
            </span>
            <span className="text-sm font-medium text-brand-deep/70">
              Foto em breve
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
          {item.category === "bebida" ? "Bebida" : "Prato"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-lg font-bold text-brand-deep">{item.name}</h3>
        {item.description ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-neutral-600">
            {item.description}
          </p>
        ) : null}
        <p className="mt-auto text-2xl font-extrabold tracking-tight text-brand">
          {formatBRL(Number(item.price))}
        </p>
        {quantity === 0 ? (
          <Button
            size="lg"
            className="w-full shadow-lg shadow-brand/25 transition-transform active:scale-[0.98]"
            onClick={() => addItem(item, 1)}
          >
            Adicionar ao carrinho
          </Button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-brand/15 bg-brand/5 p-1.5">
            <Button
              variant="secondary"
              size="sm"
              className="min-w-11 rounded-xl border-brand/10"
              aria-label="Diminuir quantidade"
              onClick={() => setQuantity(item.id, quantity - 1)}
            >
              −
            </Button>
            <span className="min-w-8 text-center text-base font-bold text-brand-deep">
              {quantity}
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="min-w-11 rounded-xl border-brand/10"
              aria-label="Aumentar quantidade"
              onClick={() => setQuantity(item.id, quantity + 1)}
            >
              +
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}