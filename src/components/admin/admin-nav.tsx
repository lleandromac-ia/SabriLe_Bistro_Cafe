"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { AdminOrderAlerts } from "@/components/admin/admin-order-alerts";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/cardapio", label: "Cardápio" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="font-bold text-neutral-900">SabriLe — Admin</p>
          <p className="text-xs text-neutral-500">Gerencie pedidos e cardápio</p>
        </div>
        <nav className="flex flex-wrap items-center gap-2">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                  active
                    ? "bg-brand text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <AdminOrderAlerts />
          <form action={signOutAction}>
            <Button type="submit" variant="secondary" size="sm">
              Sair
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}