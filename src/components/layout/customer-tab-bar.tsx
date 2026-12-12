"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartDrawerOpen } from "@/components/layout/customer-header";
import { useCart } from "@/context/cart-context";
import { cartDrawerStore } from "@/lib/cart/drawer-store";
import { formatBRL } from "@/lib/utils/currency";

const tabs = [
  { href: "/", label: "Início", icon: HomeIcon },
  { href: "/cardapio", label: "Cardápio", icon: MenuIcon },
  { href: "/meus-pedidos", label: "Pedidos", icon: OrdersIcon },
] as const;

export function CustomerTabBar() {
  const pathname = usePathname();
  const { itemCount, subtotal } = useCart();
  const drawerOpen = useCartDrawerOpen();
  const hideCartCta =
    drawerOpen ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/pedido/");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="md:hidden">
      {itemCount > 0 && !hideCartCta ? (
        <div className="pointer-events-none fixed inset-x-0 z-40 px-3 pb-2 app-tab-offset">
          <button
            type="button"
            onClick={() => cartDrawerStore.setOpen(true)}
            className="pointer-events-auto flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-4 py-3 text-white shadow-[0_10px_28px_rgba(234,29,44,0.4)]"
          >
            <span className="text-sm font-semibold">
              {itemCount} {itemCount === 1 ? "item" : "itens"} · ver pedido
            </span>
            <span className="text-sm font-bold">{formatBRL(subtotal)}</span>
          </button>
        </div>
      ) : null}

      <nav
        aria-label="Navegação do aplicativo"
        className="fixed inset-x-0 bottom-0 z-40 select-none border-t border-[#eadfd0] bg-[#fbf6ee]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <ul className="grid grid-cols-4">
          {tabs.map((tab) => {
            const active = isActive(tab.href);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className={`flex touch-manipulation flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${
                    active ? "text-brand" : "text-[#8a6a55]"
                  }`}
                >
                  <Icon active={active} />
                  {tab.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => cartDrawerStore.setOpen(true)}
              className="relative flex w-full touch-manipulation flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-[#8a6a55]"
            >
              <CartIcon />
              {itemCount > 0 ? (
                <span className="absolute right-[calc(50%-1.35rem)] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              ) : null}
              Carrinho
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.15 : 0}
      />
    </svg>
  );
}

function MenuIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7h16M4 12h16M4 17h10"
        stroke="currentColor"
        strokeWidth={active ? 2.4 : 1.9}
        strokeLinecap="round"
      />
    </svg>
  );
}

function OrdersIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 4h8a2 2 0 0 1 2 2v14l-6-3-6 3V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.8}
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.15 : 0}
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 7h15l-1.4 8.2A2 2 0 0 1 17.6 17H9.2a2 2 0 0 1-2-1.7L6 7Zm0 0L5 4H2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="20" r="1.2" fill="currentColor" />
      <circle cx="17" cy="20" r="1.2" fill="currentColor" />
    </svg>
  );
}
