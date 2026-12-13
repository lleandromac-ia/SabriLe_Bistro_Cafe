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
import { formatOrderCode } from "@/lib/orders/code";
import type { TrackedOrder } from "@/lib/orders/code";

export function OrderSuccessView({
  paidOrder,
  paymentConfirmed,
  receiptUrl,
}: {
  paidOrder?: TrackedOrder | null;
  paymentConfirmed?: boolean;
  receiptUrl?: string | null;
}) {
  const summary = useSyncExternalStore(
    subscribeOrderConfirmation,
    getOrderConfirmationSnapshot,
    getOrderConfirmationServerSnapshot,
  );

  const orderId = paidOrder?.id ?? summary?.orderId;
  const customerName = paidOrder?.customer_name ?? summary?.customerName;
  const items = paidOrder?.items.length
    ? paidOrder.items
    : summary?.items ?? [];
  const total = paidOrder?.total ?? summary?.total;
  const cashbackApplied = summary?.cashbackApplied ?? 0;
  const cashbackEarned = summary?.cashbackEarned ?? 0;
  const paid = Boolean(paymentConfirmed || summary?.paymentStatus === "paid");
  const code = orderId ? formatOrderCode(orderId) : null;

  if (!orderId) {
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
          Obrigado{customerName ? `, ${customerName}` : ""}!
        </h1>
        <p className="mt-2 text-neutral-600">
          {paid
            ? "Pagamento aprovado. Seu pedido já pode ir para a cozinha."
            : "Recebemos seu pedido. Estamos confirmando o pagamento."}
        </p>
        {code ? (
          <p className="mt-1 text-sm text-neutral-500">
            Código do pedido:{" "}
            <span className="font-mono font-bold text-brand-deep">{code}</span>
          </p>
        ) : null}
      </div>

      {paid ? (
        <p className="mb-4 rounded-xl bg-green-50 px-3 py-2 text-center text-sm font-semibold text-green-800">
          Pagamento pago
        </p>
      ) : null}

      {items.length ? (
        <ul className="space-y-2 border-y border-neutral-100 py-4">
          {items.map((item, index) => (
            <li
              key={`${item.name}-${index}`}
              className="flex justify-between text-sm"
            >
              <span>
                {item.quantity}x {item.name}
              </span>
              <span className="font-medium">{formatBRL(item.subtotal)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {cashbackApplied > 0 ? (
        <p className="mt-3 text-sm text-green-700">
          Cashback usado: {formatBRL(cashbackApplied)}
        </p>
      ) : null}

      {typeof total === "number" ? (
        <div className="mt-4 flex items-center justify-between">
          <span className="font-medium text-neutral-700">
            {paid ? "Total pago" : "Total"}
          </span>
          <span className="text-xl font-bold text-brand">{formatBRL(total)}</span>
        </div>
      ) : null}

      {cashbackEarned > 0 ? (
        <p className="mt-3 rounded-xl bg-orange-50 px-3 py-2 text-sm text-brand-deep">
          Você ganhou {formatBRL(cashbackEarned)} de cashback (10%).
          Ele fica disponível em 24h para o próximo pedido.
        </p>
      ) : null}

      {receiptUrl ? (
        <p className="mt-3 text-center text-sm">
          <a
            href={receiptUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand underline"
          >
            Ver comprovante Infinite Pay
          </a>
        </p>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href={`/?codigo=${(code ?? "").replace("#", "")}#consultar`}>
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
