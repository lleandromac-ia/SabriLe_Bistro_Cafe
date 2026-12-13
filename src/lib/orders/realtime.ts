import { formatOrderCode, normalizeOrderCode } from "@/lib/orders/code";
import type { OrderStatus } from "@/lib/types/database";

export const KITCHEN_TOPIC = "kitchen-orders";
export const ORDER_BROADCAST_EVENT = "order";

export interface OrderRealtimePayload {
  type: "insert" | "update" | "delete";
  id: string;
  status: OrderStatus;
  code: string;
}

const STATUSES = new Set<OrderStatus>([
  "aguardando_pagamento",
  "novo",
  "em_preparo",
  "saiu_para_entrega",
  "entregue",
  "cancelado",
]);

export function orderTopic(codeOrId: string) {
  return `order:${normalizeOrderCode(codeOrId).slice(0, 8)}`;
}

export function toOrderRealtimePayload(
  id: string,
  status: OrderStatus,
  type: OrderRealtimePayload["type"] = "update",
): OrderRealtimePayload {
  return {
    type,
    id,
    status,
    code: formatOrderCode(id),
  };
}

export function parseOrderRealtimePayload(
  raw: unknown,
): OrderRealtimePayload | null {
  if (!raw || typeof raw !== "object") return null;
  const root = raw as Record<string, unknown>;
  const inner =
    root.payload && typeof root.payload === "object"
      ? (root.payload as Record<string, unknown>)
      : root;
  const id = typeof inner.id === "string" ? inner.id : "";
  const status = inner.status;
  if (!id || typeof status !== "string" || !STATUSES.has(status as OrderStatus)) {
    return null;
  }
  const type =
    inner.type === "insert" || inner.type === "delete" ? inner.type : "update";
  return {
    type,
    id,
    status: status as OrderStatus,
    code:
      typeof inner.code === "string" && inner.code
        ? inner.code
        : formatOrderCode(id),
  };
}

export async function broadcastOrderEvent(payload: OrderRealtimePayload) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;

  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          {
            topic: KITCHEN_TOPIC,
            event: ORDER_BROADCAST_EVENT,
            payload,
          },
          {
            topic: orderTopic(payload.id),
            event: ORDER_BROADCAST_EVENT,
            payload,
          },
        ],
      }),
    });
  } catch (error) {
    console.error("broadcastOrderEvent", error);
  }
}
