"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OrderSuccessError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pb-app mx-auto max-w-2xl px-4 py-8">
      <section className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-brand-deep">Seu pedido</h1>
        <p className="mt-2 text-neutral-600">
          O pagamento pode ter sido aprovado. Abra Meus pedidos para ver o
          status.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="secondary" onClick={() => reset()}>
            Tentar de novo
          </Button>
          <Link href="/meus-pedidos">
            <Button className="w-full">Ver meus pedidos</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
