"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { updateOrderStatusAction } from "@/app/actions/orders";
import {
  getLiveAdminOrders,
  getLiveAdminOrdersVersion,
  isLiveAdminOrdersSeeded,
  setLiveAdminOrders,
  subscribeLiveAdminOrders,
} from "@/lib/admin/admin-orders-store";
import {
  getHighlightedSnapshot,
  ingestOrders,
  reportFreshOrders,
  subscribeHighlighted,
} from "@/lib/admin/new-orders-store";
import { formatBRL } from "@/lib/utils/currency";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type OrderWithItems,
  type PaymentStatus,
} from "@/lib/types/database";

const statusOptions = Object.entries(ORDER_STATUS_LABELS) as Array<
  [OrderStatus, string]
>;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function OrdersAdminPanel({ orders }: { orders: OrderWithItems[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const highlightedKey = useSyncExternalStore(
    subscribeHighlighted,
    getHighlightedSnapshot,
    () => "",
  );
  const liveVersion = useSyncExternalStore(
    subscribeLiveAdminOrders,
    getLiveAdminOrdersVersion,
    () => "0",
  );
  void liveVersion;
  const highlighted = new Set(highlightedKey ? highlightedKey.split(",") : []);
  const list = isLiveAdminOrdersSeeded() ? getLiveAdminOrders() : orders;

  useEffect(() => {
    if (!isLiveAdminOrdersSeeded()) {
      setLiveAdminOrders(orders);
    }
    reportFreshOrders(ingestOrders(isLiveAdminOrdersSeeded() ? getLiveAdminOrders() : orders));
  }, [orders]);

  const onStatusChange = async (orderId: string, status: OrderStatus) => {
    const previous = list;
    setPendingId(orderId);
    setFeedback(null);
    setLiveAdminOrders(
      previous.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
    const result = await updateOrderStatusAction(orderId, status);
    setPendingId(null);
    if (!result.success) {
      setLiveAdminOrders(previous);
      setFeedback(result.error ?? "Erro ao atualizar.");
    } else {
      router.refresh();
    }
  };

  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <p className="text-neutral-600">Nenhum pedido recebido ainda.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{feedback}</p>
      ) : null}
      {list.map((order) => (
        <article
          key={order.id}
          className={`rounded-2xl border bg-white p-5 shadow-sm transition-all ${
            highlighted.has(order.id)
              ? "border-brand ring-2 ring-brand/30"
              : "border-neutral-100"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-neutral-900">
                {order.customer_name}
                {highlighted.has(order.id) ? (
                  <span className="ml-2 align-middle rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">
                    Novo
                  </span>
                ) : null}
              </h3>
              <p className="text-sm text-neutral-600">
                {order.customer_phone} · {order.customer_email}
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                {order.street ? `${order.street}, ` : ""}
                nº {order.house_number}
                {order.complement ? ` — ${order.complement}` : ""}
              </p>
              <p className="text-sm text-neutral-600">
                {order.neighborhood ? `${order.neighborhood}, ` : ""}
                {order.city ? `${order.city} ` : ""}
                {order.state ?? ""} · CEP {order.cep}
              </p>
              {order.notes ? (
                <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-sm text-amber-900">
                  Obs.: {order.notes}
                </p>
              ) : null}
              <PaymentBadge
                status={order.status}
                paymentStatus={order.payment_status}
                receiptUrl={order.payment_receipt_url}
              />
              <p className="text-xs text-neutral-500">{formatDate(order.created_at)}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-brand">
                {formatBRL(Number(order.total))}
              </p>
              {Number(order.cashback_applied) > 0 ? (
                <p className="text-xs text-green-700">
                  Cashback −{formatBRL(Number(order.cashback_applied))}
                </p>
              ) : null}
              {Number(order.cashback_earned) > 0 ? (
                <p className="text-xs text-neutral-500">
                  Gera {formatBRL(Number(order.cashback_earned))} (24h)
                </p>
              ) : null}
              <label className="mt-2 block text-xs text-neutral-500">
                Status
                <select
                  className="mt-1 min-h-10 rounded-xl border border-neutral-200 px-2 text-sm text-neutral-900"
                  value={order.status}
                  disabled={pendingId === order.id}
                  onChange={(e) =>
                    onStatusChange(order.id, e.target.value as OrderStatus)
                  }
                >
                  {statusOptions.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <ul className="mt-4 space-y-1 border-t border-neutral-100 pt-3 text-sm">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex justify-between text-neutral-700">
                <span>
                  {item.quantity}x {item.item_name}
                </span>
                <span>{formatBRL(Number(item.subtotal))}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

function PaymentBadge({
  status,
  paymentStatus,
  receiptUrl,
}: {
  status: OrderStatus;
  paymentStatus?: PaymentStatus | null;
  receiptUrl?: string | null;
}) {
  const value: PaymentStatus =
    paymentStatus ??
    (status === "aguardando_pagamento" ? "pending" : "paid");
  const styles: Record<PaymentStatus, string> = {
    pending: "bg-amber-100 text-amber-900",
    paid: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
    canceled: "bg-neutral-100 text-neutral-700",
    refunded: "bg-violet-100 text-violet-800",
  };
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2">
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-bold ${styles[value]}`}
      >
        {PAYMENT_STATUS_LABELS[value]}
      </span>
      {receiptUrl ? (
        <a
          href={receiptUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-brand underline"
        >
          Comprovante
        </a>
      ) : null}
    </p>
  );
}