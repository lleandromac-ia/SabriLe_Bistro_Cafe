"use client";

import { useSyncExternalStore } from "react";
import { OrderStatusFlow } from "@/components/orders/order-status-flow";
import type { TrackedOrder } from "@/lib/orders/code";
import {
  getHighlightedStatusIds,
  subscribeHighlightedStatus,
} from "@/lib/orders/customer-live-store";
import { formatBRL } from "@/lib/utils/currency";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/types/database";

const STATUS_STYLE: Record<OrderStatus, string> = {
  aguardando_pagamento: "bg-amber-100 text-amber-900",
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

export function OrderTrackingCard({ order }: { order: TrackedOrder }) {
  const status = order.status;
  const highlightedKey = useSyncExternalStore(
    subscribeHighlightedStatus,
    getHighlightedStatusIds,
    () => "",
  );
  const highlighted = highlightedKey.split(",").includes(order.id);

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition-all ${
        highlighted
          ? "border-brand ring-2 ring-brand/30"
          : "border-[#ead9c8]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-extrabold tracking-wide text-brand-deep">
            {order.code}
          </p>
          <p className="mt-0.5 text-xs text-neutral-500">
            {formatDate(order.created_at)}
            {order.customer_name ? ` · ${order.customer_name}` : ""}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[status] ?? "bg-neutral-100"}`}
        >
          {ORDER_STATUS_LABELS[status] ?? status}
        </span>
      </div>

      {order.paymentStatus === "paid" ? (
        <p className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-center text-sm font-semibold text-green-800">
          Pagamento concluído
        </p>
      ) : order.paymentStatus !== "pending" ? (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm font-semibold text-amber-900">
          {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? "Pagamento pendente"}
        </p>
      ) : null}

      <div className="mt-5">
        <OrderStatusFlow status={status} />
      </div>

      {order.items.length ? (
        <ul className="mt-4 space-y-1 border-t border-neutral-100 pt-3 text-sm text-neutral-700">
          {order.items.map((item, index) => (
            <li
              key={`${item.name}-${index}`}
              className="flex justify-between gap-3"
            >
              <span>
                {item.quantity}x {item.name}
              </span>
              <span>{formatBRL(item.subtotal)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
        <span className="text-sm text-neutral-500">Total</span>
        <span className="text-lg font-bold text-brand-deep">
          {formatBRL(order.total)}
        </span>
      </div>

      {order.notes ? (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Obs.: {order.notes}
        </p>
      ) : null}
    </article>
  );
}
