"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/lib/utils/currency";
import {
  getOrderConfirmationServerSnapshot,
  getOrderConfirmationSnapshot,
  subscribeOrderConfirmation,
} from "@/lib/order/order-confirmation";

export function OrderSuccessView() {
  const summary = useSyncExternalStore(
    subscribeOrderConfirmation,
    getOrderConfirmationSnapshot,
    getOrderConfirmationServerSnapshot,
  );

  if (!summary) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-neutral-600">
          Não encontramos os detalhes deste pedido. Se você acabou de finalizar,
          verifique seu e-mail ou faça um novo pedido.
        </p>
        <Link href="/" className="mt-4 inline-block">
          <Button>Voltar ao cardápio</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Obrigado, {summary.customerName}!
        </h1>
        <p className="mt-2 text-neutral-600">
          Seu pedido foi recebido e já está na fila da cozinha.
        </p>
        <p className="mt-1 text-sm text-neutral-500">
          Código do pedido:{" "}
          <span className="font-mono font-bold text-brand-deep">
            #{summary.orderId.replace(/-/g, "").slice(0, 8)}
          </span>
        </p>
      </div>

      <ul className="space-y-2 border-y border-neutral-100 py-4">
        {summary.items.map((item) => (
          <li
            key={`${item.name}-${item.quantity}`}
            className="flex justify-between text-sm"
          >
            <span>
              {item.quantity}x {item.name}
            </span>
            <span className="font-medium">{formatBRL(item.subtotal)}</span>
          </li>
        ))}
      </ul>

      {summary.cashbackApplied > 0 ? (
        <p className="mt-3 text-sm text-green-700">
          Cashback usado: {formatBRL(summary.cashbackApplied)}
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between">
        <span className="font-medium text-neutral-700">
          Total a pagar na entrega*
        </span>
        <span className="text-xl font-bold text-brand">
          {formatBRL(summary.total)}
        </span>
      </div>
      {summary.cashbackEarned > 0 ? (
        <p className="mt-3 rounded-xl bg-orange-50 px-3 py-2 text-sm text-brand-deep">
          Você ganhou {formatBRL(summary.cashbackEarned)} de cashback (10%).
          Ele fica disponível em 24h para o próximo pedido.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-neutral-500">
        * Pagamento online será habilitado em uma próxima versão. Seus dados
        ficam salvos neste aparelho para o próximo pedido.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href={`/?codigo=${summary.orderId.replace(/-/g, "").slice(0, 8)}#consultar`}
        >
          <Button size="lg" variant="secondary" className="w-full">
            Acompanhar pedido
          </Button>
        </Link>
        <Link href="/cardapio">
          <Button size="lg" className="w-full">
            Fazer novo pedido
          </Button>
        </Link>
      </div>
    </div>
  );
}