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
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar carrinho"
            onClick={close}
          />
          <aside className="relative flex h-[min(92dvh,100%)] w-full max-w-md flex-col rounded-t-3xl bg-white text-neutral-900 shadow-2xl md:h-full md:rounded-none lg:max-w-lg">
            <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-neutral-200 md:hidden" />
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
                </div>
              )}
            </div>
            {itemCount > 0 ? (
              <div className="border-t border-neutral-200 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="mb-3 flex items-center justify-between text-base">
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
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}