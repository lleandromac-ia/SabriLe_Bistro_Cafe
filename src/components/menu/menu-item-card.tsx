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
    <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-brand-warm/20 via-neutral-100 to-brand-accent/15">
        {item.image_url && !imageError ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 33vw"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-neutral-500">
            <span className="text-3xl" aria-hidden>
              🍽️
            </span>
            <span className="text-sm">Foto em breve</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold text-neutral-900">{item.name}</h3>
        {item.description ? (
          <p className="line-clamp-2 text-sm text-neutral-600">
            {item.description}
          </p>
        ) : null}
        <p className="mt-auto text-lg font-bold text-brand">{formatBRL(Number(item.price))}</p>
        {quantity === 0 ? (
          <Button size="lg" className="w-full" onClick={() => addItem(item, 1)}>
            Adicionar
          </Button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-1">
            <Button
              variant="secondary"
              size="sm"
              className="min-w-11 rounded-lg"
              aria-label="Diminuir quantidade"
              onClick={() => setQuantity(item.id, quantity - 1)}
            >
              −
            </Button>
            <span className="min-w-8 text-center font-semibold">{quantity}</span>
            <Button
              variant="secondary"
              size="sm"
              className="min-w-11 rounded-lg"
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