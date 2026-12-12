"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/context/cart-context";
import { formatBRL } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { cartDrawerStore } from "@/lib/cart/drawer-store";
import { useCartDrawerOpen } from "@/components/layout/customer-header";

export function CartPanel() {
  const { lines, itemCount, subtotal, setQuantity, removeItem } = useCart();
  const drawerOpen = useCartDrawerOpen();

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const close = () => cartDrawerStore.setOpen(false);

  return (
    <>
      {itemCount > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#140c0a]/90 p-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-4 py-3.5 text-left text-white shadow-[0_8px_32px_rgba(234,29,44,0.45)]"
            onClick={() => cartDrawerStore.setOpen(true)}
          >
            <span className="font-semibold">
              {itemCount} {itemCount === 1 ? "item" : "itens"} no carrinho
            </span>
            <span className="font-bold">{formatBRL(subtotal)}</span>
          </button>
        </div>
      ) : null}

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar carrinho"
            onClick={close}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white text-neutral-900 shadow-2xl lg:max-w-lg">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="text-lg font-bold">Seu carrinho</h2>
              <Button variant="ghost" onClick={close}>
                Fechar
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {itemCount === 0 ? (
                <p className="text-center text-neutral-600">
                  Seu carrinho está vazio. Escolha algo no cardápio.
                </p>
              ) : (
                <div className="space-y-3">
                  {lines.map((line) => (
                    <div
                      key={line.menuItemId}
                      className="flex gap-3 border-b border-neutral-100 pb-3 last:border-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-neutral-900">
                          {line.name}
                        </p>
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
                            onClick={() =>
                              setQuantity(line.menuItemId, line.quantity - 1)
                            }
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
                            onClick={() =>
                              setQuantity(line.menuItemId, line.quantity + 1)
                            }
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
                  <Link href="/checkout" className="block" onClick={close}>
                    <Button size="lg" className="w-full">
                      Finalizar pedido
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}