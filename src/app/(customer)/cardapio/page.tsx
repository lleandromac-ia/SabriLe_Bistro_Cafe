import { Suspense } from "react";
import { MenuSection } from "@/components/menu/menu-section";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Cardápio — SabriLê Café & Bistrô",
};

export default function CardapioPage() {
  return (
    <main className="mx-auto max-w-6xl pb-28 pt-6 lg:pb-12">
      <section className="customer-menu-panel mx-4 rounded-[2rem] px-4 py-8 md:mx-6 md:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
              Cardápio
            </p>
            <h1 className="text-2xl font-bold text-brand-deep md:text-3xl">
              Escolha o que vai para a mesa
            </h1>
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
  );
}