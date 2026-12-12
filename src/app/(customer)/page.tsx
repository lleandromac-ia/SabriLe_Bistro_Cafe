import { Suspense } from "react";
import { CartPanel } from "@/components/cart/cart-panel";
import { CustomerHeader } from "@/components/layout/customer-header";
import { MenuCatalog } from "@/components/menu/menu-catalog";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveMenuItems } from "@/lib/data/menu";
import type { MenuItem } from "@/lib/types/database";

async function MenuSection() {
  let items: MenuItem[] = [];
  let configError = false;

  try {
    items = await getActiveMenuItems();
  } catch {
    configError = true;
  }

  if (configError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Configuração pendente</p>
        <p className="mt-1 text-sm">
          Crie o arquivo `.env.local` com as chaves do Supabase (veja
          `.env.local.example`) e execute o SQL em `supabase/schema.sql`.
        </p>
      </div>
    );
  }

  return <MenuCatalog items={items} />;
}

export default function HomePage() {
  return (
    <>
      <CustomerHeader />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-10">
        <section className="mb-8 rounded-3xl bg-gradient-to-br from-brand-warm/90 via-brand-accent/80 to-brand/90 p-6 text-white shadow-md md:p-8">
          <p className="text-sm font-medium uppercase tracking-wide text-white/80">
            Bem-vindo
          </p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">
            Sabores da casa, do jeito iFood de pedir
          </h1>
          <p className="mt-2 max-w-2xl text-white/90">
            Escolha pratos e bebidas, monte seu carrinho e finalize em poucos
            toques — sem criar conta.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72" />
              ))}
            </div>
          }
        >
          <MenuSection />
        </Suspense>
      </main>
      <CartPanel />
    </>
  );
}