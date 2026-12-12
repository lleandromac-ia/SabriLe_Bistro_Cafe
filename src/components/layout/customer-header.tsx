"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { useCart } from "@/context/cart-context";
import { cartDrawerStore } from "@/lib/cart/drawer-store";

const links = [
  { href: "/", label: "Início" },
  { href: "/cardapio", label: "Cardápio" },
  { href: "/meus-pedidos", label: "Meus pedidos" },
];

export function CustomerHeader() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-30 border-b border-[#eadfd0] bg-[#fbf6ee]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:py-3.5">
        <Link href="/" className="shrink-0" aria-label="SabriLê — início">
          <BrandMark />
        </Link>

        <nav className="order-3 flex w-full items-center justify-center gap-1 overflow-x-auto pb-1 md:order-none md:w-auto md:pb-0">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive(link.href)
                  ? "bg-[#f3e6d4] text-[#6b2c14]"
                  : "text-[#8a6a55] hover:text-[#6b2c14]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => cartDrawerStore.setOpen(true)}
          className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#6b2c14] text-white shadow-sm transition hover:brightness-110"
          aria-label="Abrir carrinho"
        >
          🛍️
          {itemCount > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold">
              {itemCount}
            </span>
          ) : null}
        </button>
      </div>
    </header>
  );
}

export function useCartDrawerOpen() {
  return useSyncExternalStore(
    cartDrawerStore.subscribe,
    cartDrawerStore.getSnapshot,
    cartDrawerStore.getServerSnapshot,
  );
}