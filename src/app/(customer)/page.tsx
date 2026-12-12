import Image from "next/image";
import { io } from "next/cache";
import { Suspense } from "react";
import { CartPanel } from "@/components/cart/cart-panel";
import { CustomerHeader } from "@/components/layout/customer-header";
import { MenuCatalog } from "@/components/menu/menu-catalog";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveMenuItems } from "@/lib/data/menu";
import type { MenuItem } from "@/lib/types/database";

async function MenuSection() {
  // Busca o cardápio no request (Supabase usa Date.now internamente).
  await io();
  let items: MenuItem[] = [];
  let configError = false;

  try {
    items = await getActiveMenuItems();
  } catch {
    configError = true;
  }

  if (configError) {
    return (
      <div className="rounded-2xl border border-red-300/50 bg-red-950/40 p-6 text-red-100">
        <p className="font-semibold">Configuração pendente</p>
        <p className="mt-1 text-sm text-red-100/80">
          Crie o arquivo `.env.local` com as chaves do Supabase e execute o SQL
          em `supabase/schema.sql`.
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
      <main className="mx-auto max-w-6xl pb-28 lg:pb-12">
        <section className="relative overflow-hidden px-4 pb-10 pt-6 md:px-6 md:pt-8">
          <div className="absolute inset-0 -z-10 opacity-35">
            <Image
              src="/branding/sabrile-layout.jpg"
              alt=""
              fill
              className="object-cover object-center blur-sm"
              sizes="100vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-[#2a1610]/80 to-[#140c0a]" />
          </div>

          <div className="relative rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-md md:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
              Peça em minutos
            </p>
            <h1 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Sabores que{" "}
              <span className="bg-gradient-to-r from-brand-accent to-brand bg-clip-text text-transparent">
                abrem o apetite
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-white/75 md:text-lg">
              Pratos e bebidas da casa, visual de delivery premium e checkout
              rápido — sem cadastro.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["Entrega caprichada", "Ingredientes selecionados", "Carrinho em 1 toque"].map(
                (tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium text-white/90"
                  >
                    {tag}
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>

        <section className="customer-menu-panel relative -mt-2 rounded-t-[2.25rem] px-4 pb-10 pt-8 md:px-8 md:pt-10">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
                Cardápio
              </p>
              <h2 className="text-2xl font-bold text-brand-deep md:text-3xl">
                Escolha o que vai para a mesa
              </h2>
            </div>
            <p className="text-sm text-neutral-600">
              Toque em <strong className="text-brand">Adicionar</strong> e monte
              seu pedido
            </p>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-80 rounded-3xl" />
                ))}
              </div>
            }
          >
            <MenuSection />
          </Suspense>
        </section>
      </main>
      <CartPanel />
    </>
  );
}