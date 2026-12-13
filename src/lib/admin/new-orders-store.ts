import type { OrderStatus, OrderWithItems } from "@/lib/types/database";

type Listener = () => void;

const highlighted = new Set<string>();
const knownIds = new Set<string>();
const lastKitchenStatus = new Map<string, OrderStatus>();
const listeners = new Set<Listener>();
const freshListeners = new Set<(orders: OrderWithItems[]) => void>();
let seeded = false;

function isKitchenReady(order: OrderWithItems) {
  return order.status !== "aguardando_pagamento";
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function markOrdersAsNew(ids: string[]) {
  if (!ids.length) return;
  ids.forEach((id) => highlighted.add(id));
  emit();
  window.setTimeout(() => {
    ids.forEach((id) => highlighted.delete(id));
    emit();
  }, 16000);
}

export function subscribeHighlighted(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHighlightedOrderIds() {
  return highlighted;
}

export function getHighlightedSnapshot() {
  return [...highlighted].join(",");
}

/** Sino só quando o pedido entra na cozinha (pago), não em aguardando_pagamento. */
export function ingestOrders(orders: OrderWithItems[]): OrderWithItems[] {
  if (!seeded) {
    orders.forEach((order) => {
      knownIds.add(order.id);
      lastKitchenStatus.set(order.id, order.status);
    });
    seeded = true;
    return [];
  }
  const fresh: OrderWithItems[] = [];
  orders.forEach((order) => {
    const previous = lastKitchenStatus.get(order.id);
    lastKitchenStatus.set(order.id, order.status);
    knownIds.add(order.id);
    const becameKitchen =
      isKitchenReady(order) &&
      (previous === undefined || previous === "aguardando_pagamento");
    if (becameKitchen) fresh.push(order);
  });
  return fresh;
}

export function reportFreshOrders(fresh: OrderWithItems[]) {
  if (!fresh.length) return;
  markOrdersAsNew(fresh.map((order) => order.id));
  freshListeners.forEach((listener) => listener(fresh));
}

export function subscribeFreshOrders(
  listener: (orders: OrderWithItems[]) => void,
) {
  freshListeners.add(listener);
  return () => {
    freshListeners.delete(listener);
  };
}
