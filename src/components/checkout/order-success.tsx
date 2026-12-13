"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { CreatedOrderSummary } from "@/app/actions/orders";
import { confirmInfinitePayReturnAction } from "@/app/actions/infinitepay";
import { Button } from "@/components/ui/button";
import { OrderTrackingCard } from "@/components/orders/order-tracking-card";
import { formatBRL } from "@/lib/utils/currency";
import { getOrderConfirmationSnapshot } from "@/lib/order/order-confirmation";
import {
  ingestCustomerOrders,
  watchOrderCode,
} from "@/lib/orders/customer-live-store";
import type { TrackedOrder } from "@/lib/orders/code";

export function OrderSuccessView() {
  const searchParams = useSearchParams();
  const orderNsu = searchParams.get("order_nsu");
  const transactionNsu = searchParams.get("transaction_nsu");
  const slug = searchParams.get("slug") ?? searchParams.get("invoice_slug");
  const captureMethod = searchParams.get("capture_method");
  const receiptUrl = searchParams.get("receipt_url");

  const [summary, setSummary] = useState<CreatedOrderSummary | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [paid, setPaid] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    setSummary(getOrderConfirmationSnapshot());
    setSessionReady(true);
  }, []);

  const nsu = orderNsu || order?.id || summary?.orderId || "";
  const receipt = receiptUrl || order?.receiptUrl || null;
  const customerName = order?.customer_name ?? summary?.customerName;
  const items = order?.items.length ? order.items : summary?.items ?? [];
  const total = order?.total ?? summary?.total;
  const cashbackApplied = summary?.cashbackApplied ?? 0;
  const cashbackEarned = summary?.cashbackEarned ?? 0;

  const returnParams = useMemo(
    () => ({
      orderNsu: nsu,
      transactionNsu,
      slug,
      captureMethod,
      receiptUrl,
    }),
    [nsu, transactionNsu, slug, captureMethod, receiptUrl],
  );

  useEffect(() => {
    if (!order) return;
    watchOrderCode(order.code);
    ingestCustomerOrders([order]);
  }, [order]);

  useEffect(() => {
    if (!sessionReady) return;
    if (!nsu) {
      setChecking(false);
      return;
    }
    if (paid) {
      setChecking(false);
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timer: number | undefined;

    const poll = async () => {
      attempts += 1;
      try {
        const result = await confirmInfinitePayReturnAction(returnParams);
        if (cancelled) return;
        if (result.order) setOrder(result.order);
        if (result.paid) {
          setPaid(true);
          setChecking(false);
          return;
        }
      } catch (error) {
        console.error(error);
      }
      if (cancelled) return;
      if (attempts < 20) {
        timer = window.setTimeout(() => {
          void poll();
        }, 2000);
      } else {
        setChecking(false);
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [sessionReady, nsu, paid, returnParams]);

  if (!sessionReady) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-neutral-500">Carregando seu pedido…</p>
      </div>
    );
  }

  if (!nsu && !order) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-neutral-600">
          Não encontramos os detalhes deste pedido. Se você acabou de finalizar,
          abra Meus pedidos — o pagamento pode já ter sido registrado.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link href="/meus-pedidos">
            <Button className="w-full">Ver meus pedidos</Button>
          </Link>
          <Link href="/cardapio">
            <Button variant="secondary" className="w-full">
              Voltar ao cardápio
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm md:p-8">
        <div
          className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
            paid ? "bg-green-100" : "bg-amber-100"
          }`}
        >
          {paid ? "✓" : "⏳"}
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          {paid ? "Pagamento concluído" : "Confirmando pagamento"}
          {customerName ? `, ${customerName}` : ""}
        </h1>
        <p className="mt-2 text-neutral-600">
          {paid
            ? "Seu pedido já foi para a cozinha. Acompanhe o status abaixo."
            : checking
              ? "Você voltou da Infinite Pay. Estamos registrando o pagamento no pedido…"
              : "Ainda não recebemos a confirmação. Se você já pagou, aguarde alguns segundos ou atualize a página."}
        </p>
        {paid && typeof total === "number" ? (
          <p className="mt-3 text-sm text-neutral-500">
            Total pago <span className="font-bold text-brand">{formatBRL(total)}</span>
          </p>
        ) : null}
        {cashbackApplied > 0 ? (
          <p className="mt-2 text-sm text-green-700">
            Cashback usado: {formatBRL(cashbackApplied)}
          </p>
        ) : null}
        {paid && cashbackEarned > 0 ? (
          <p className="mt-3 rounded-xl bg-orange-50 px-3 py-2 text-sm text-brand-deep">
            Você ganhou {formatBRL(cashbackEarned)} de cashback (10%).
            Ele fica disponível em 24h para o próximo pedido.
          </p>
        ) : null}
        {receipt ? (
          <p className="mt-3 text-sm">
            <a
              href={receipt}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand underline"
            >
              Ver comprovante Infinite Pay
            </a>
          </p>
        ) : null}
      </div>

      {order ? (
        <OrderTrackingCard order={order} />
      ) : items.length ? (
        <ul className="space-y-2 rounded-2xl bg-white p-5 shadow-sm">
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

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/meus-pedidos">
          <Button size="lg" variant="secondary" className="w-full">
            Ver meus pedidos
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
