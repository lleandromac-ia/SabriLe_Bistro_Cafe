import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { OrderLookup } from "@/components/orders/order-lookup";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="pb-app">
      <section className="relative overflow-hidden px-4 pb-10 pt-6 md:px-6 md:pt-10">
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

        <div className="relative mx-auto max-w-6xl rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-md md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
            {SITE.tagline}
          </p>
          <h1 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
            Sabores que{" "}
            <span className="bg-gradient-to-r from-brand-accent to-brand bg-clip-text text-transparent">
              abrem o apetite
            </span>
          </h1>
          <p className="mt-4 max-w-lg text-base text-white/75 md:text-lg">
            {SITE.blurb} Peça pelo cardápio, acompanhe o status e retire ou
            receba em casa.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/cardapio">
              <Button size="lg">Ver cardápio</Button>
            </Link>
            <Link href="#consultar">
              <Button size="lg" variant="secondary">
                Consultar pedido
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="customer-menu-panel relative mx-auto max-w-6xl rounded-[2rem] px-4 py-10 md:px-8">
        <Suspense
          fallback={
            <div className="mb-10 h-40 animate-pulse rounded-2xl bg-white/70" />
          }
        >
          <OrderLookup />
        </Suspense>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-brand-deep">Cardápio</p>
            <p className="mt-2 text-sm text-neutral-600">
              Pratos e bebidas da casa, prontos para adicionar ao carrinho.
            </p>
            <Link
              href="/cardapio"
              className="mt-3 inline-block text-sm font-semibold text-brand"
            >
              Pedir agora →
            </Link>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-brand-deep">Meus pedidos</p>
            <p className="mt-2 text-sm text-neutral-600">
              Veja o fluxo de cada pedido feito neste aparelho.
            </p>
            <Link
              href="/meus-pedidos"
              className="mt-3 inline-block text-sm font-semibold text-brand"
            >
              Ver lista →
            </Link>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-brand-deep">Onde estamos</p>
            <p className="mt-2 text-sm text-neutral-600">{SITE.address}</p>
            <p className="mt-1 text-sm text-neutral-500">{SITE.hours}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
