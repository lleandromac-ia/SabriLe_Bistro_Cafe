"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/context/cart-context";
import { formatBRL } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";

export function CartPanel() {
  const { lines, itemCount, subtotal, setQuantity, removeItem } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (itemCount === 0) return null;

  const linesList = (
    <div className="space-y-3">
      {lines.map((line) => (
        <div
          key={line.menuItemId}
          className="flex gap-3 border-b border-neutral-100 pb-3 last:border-0"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-neutral-900">{line.name}</p>
            <p className="text-sm text-neutral-500">
              {formatBRL(line.unitPrice)} · Subtotal{" "}
              {formatBRL(line.unitPrice * line.quantity)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="sm"
                className="min-w-9 px-2"
                onClick={() => setQuantity(line.menuItemId, line.quantity - 1)}
                aria-label="Diminuir"
              >
                −
              </Button>
              <span className="w-6 text-center text-sm font-semibold">
                {line.quantity}
              </span>
              <Button
                variant="secondary"
                size="sm"
                className="min-w-9 px-2"
                onClick={() => setQuantity(line.menuItemId, line.quantity + 1)}
                aria-label="Aumentar"
              >
                +
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600"
              onClick={() => removeItem(line.menuItemId)}
            >
              Remover
            </Button>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between pt-2 text-base">
        <span className="text-neutral-600">Total</span>
        <span className="text-xl font-bold text-neutral-900">
          {formatBRL(subtotal)}
        </span>
      </div>
      <Link href="/checkout" className="block" onClick={() => setDrawerOpen(false)}>
        <Button size="lg" className="w-full">
          Finalizar pedido
        </Button>
      </Link>
    </div>
  );

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#140c0a]/90 p-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-4 py-3.5 text-left text-white shadow-[0_8px_32px_rgba(234,29,44,0.45)]"
          onClick={() => setDrawerOpen(true)}
        >
          <span className="font-semibold">
            {itemCount} {itemCount === 1 ? "item" : "itens"} no carrinho
          </span>
          <span className="font-bold">{formatBRL(subtotal)}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-5 py-3.5 text-white shadow-[0_12px_40px_rgba(234,29,44,0.4)] transition hover:brightness-110 lg:flex"
      >
        <span className="font-semibold">Carrinho ({itemCount})</span>
        <span className="font-bold">{formatBRL(subtotal)}</span>
      </button>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar carrinho"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl lg:max-w-lg">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="text-lg font-bold">Seu carrinho</h2>
              <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
                Fechar
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{linesList}</div>
          </aside>
        </div>
      ) : null}
    </>
  );
}