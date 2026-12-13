import type {
  OrderStatus,
  OrderWithItems,
  PaymentStatus,
} from "@/lib/types/database";

export interface TrackedOrder {
  id: string;
  code: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  receiptUrl: string | null;
  total: number;
  created_at: string;
  customer_name: string;
  notes: string | null;
  items: Array<{
    name: string;
    quantity: number;
    subtotal: number;
  }>;
}

export function toTrackedOrder(order: OrderWithItems): TrackedOrder {
  const paymentStatus: PaymentStatus =
    order.payment_status ??
    (order.status === "aguardando_pagamento" ? "pending" : "paid");
  return {
    id: order.id,
    code: formatOrderCode(order.id),
    status: order.status,
    paymentStatus,
    receiptUrl: order.payment_receipt_url ?? null,
    total: Number(order.total),
    created_at: order.created_at,
    customer_name: order.customer_name.split(" ")[0] ?? order.customer_name,
    notes: order.notes ?? null,
    items: order.order_items.map((item) => ({
      name: item.item_name,
      quantity: item.quantity,
      subtotal: Number(item.subtotal),
    })),
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function formatOrderCode(orderId: string) {
  return `#${orderId.replace(/-/g, "").slice(0, 8).toLowerCase()}`;
}

export function normalizeOrderCode(raw: string) {
  return raw.replace(/[^a-f0-9]/gi, "").toLowerCase();
}

export function isUuid(value: string) {
  return UUID_RE.test(value);
}

/** Faixa de UUIDs cujo primeiro grupo é o código de 8 hex (ex.: 1964c008). */
export function uuidPrefixRange(code: string) {
  const prefix = normalizeOrderCode(code).slice(0, 8);
  return {
    from: `${prefix}-0000-0000-0000-000000000000`,
    to: `${prefix}-ffff-ffff-ffff-ffffffffffff`,
  };
}
