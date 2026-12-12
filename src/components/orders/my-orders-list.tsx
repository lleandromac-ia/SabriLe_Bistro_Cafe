"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getMyOrdersAction } from "@/app/actions/my-orders";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  getStoredCustomerServerSnapshot,
  getStoredCustomerSnapshot,
  subscribeStoredCustomer,
} from "@/lib/customer/storage";
import { formatBRL } from "@/lib/utils/currency";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
  type OrderWithItems,
} from "@/lib/types/database";
import { useSyncExternalStore } from "react";

const STATUS_STYLE: Record<OrderStatus, string> = {
  novo: "bg-sky-100 text-sky-800",
  em_preparo: "bg-amber-100 text-amber-900",
  saiu_para_entrega: "bg-violet-100 text-violet-800",
  entregue: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-800",
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function MyOrdersList() {
  const stored = useSyncExternalStore(
    subscribeStoredCustomer,
    getStoredCustomerSnapshot,
    getStoredCustomerServerSnapshot,
  );
  const [orders, setOrders] = useState<OrderWithItems[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!stored) return;
    let cancelled = false;
    void getMyOrdersAction(stored.customer_email, stored.id).then((list) => {
      if (cancelled) return;
      setOrders(list);
      setError(null);
    }).catch(() => {
      if (cancelled) return;
      setError("Não foi possível carregar seus pedidos.");
      setOrders([]);
    });
    return () => {
      cancelled = true;
    };
  }, [stored]);

  if (!stored) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
        <p className="text-neutral-700">
          Ainda não identificamos um pedido neste aparelho.
        </p>
        <p className="mt-1 text-sm text-neutral-500">
          Finalize um pedido no cardápio para acompanhar o status aqui.
        </p>
        <Link href="/cardapio" className="mt-4 inline-block">
          <Button>Ir ao cardápio</Button>
        </Link>
      </div>
    );
  }

  if (orders === null) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
        <p className="text-neutral-700">Nenhum pedido encontrado para {stored.customer_email}.</p>
        <Link href="/cardapio" className="mt-4 inline-block">
          <Button>Fazer um pedido</Button>
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => {
        const status = order.status as OrderStatus;
        return (
          <li
            key={order.id}
            className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-neutral-500">
                  {formatDate(order.created_at)} · #{order.id.slice(0, 8)}
                </p>
                <p className="mt-1 text-lg font-bold text-brand-deep">
                  {formatBRL(Number(order.total))}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[status] ?? "bg-neutral-100"}`}
              >
                {ORDER_STATUS_LABELS[status] ?? status}
              </span>
            </div>
            <ul className="mt-3 space-y-1 border-t border-neutral-100 pt-3 text-sm text-neutral-700">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3">
                  <span>
                    {item.quantity}x {item.item_name}
                  </span>
                  <span>{formatBRL(Number(item.subtotal))}</span>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}