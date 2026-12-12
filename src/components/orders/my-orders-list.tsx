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
import { OrderTrackingCard } from "@/components/orders/order-tracking-card";
import { toTrackedOrder } from "@/lib/orders/code";
import type { OrderWithItems } from "@/lib/types/database";
import { useSyncExternalStore } from "react";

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
      {orders.map((order) => (
        <li key={order.id}>
          <OrderTrackingCard order={toTrackedOrder(order)} />
        </li>
      ))}
    </ul>
  );
}