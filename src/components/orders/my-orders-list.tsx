"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  getStoredCustomerServerSnapshot,
  getStoredCustomerSnapshot,
  subscribeStoredCustomer,
} from "@/lib/customer/storage";
import { OrderTrackingCard } from "@/components/orders/order-tracking-card";
import {
  getCustomerOrders,
  getCustomerOrdersVersion,
  isCustomerOrdersSeeded,
  subscribeCustomerOrders,
} from "@/lib/orders/customer-live-store";

export function MyOrdersList() {
  const stored = useSyncExternalStore(
    subscribeStoredCustomer,
    getStoredCustomerSnapshot,
    getStoredCustomerServerSnapshot,
  );
  const version = useSyncExternalStore(
    subscribeCustomerOrders,
    getCustomerOrdersVersion,
    () => "0",
  );
  void version;
  const orders = getCustomerOrders();
  const seeded = isCustomerOrdersSeeded();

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

  if (!seeded) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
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
          <OrderTrackingCard order={order} />
        </li>
      ))}
    </ul>
  );
}
