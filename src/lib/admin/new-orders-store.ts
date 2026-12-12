import type { OrderWithItems } from "@/lib/types/database";

type Listener = () => void;

const highlighted = new Set<string>();
const knownIds = new Set<string>();
const listeners = new Set<Listener>();
const freshListeners = new Set<(orders: OrderWithItems[]) => void>();
let seeded = false;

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

/** Primeira lista só registra IDs; as seguintes devolvem pedidos que ainda não tinham aparecido. */
export function ingestOrders(orders: OrderWithItems[]): OrderWithItems[] {
  if (!seeded) {
    orders.forEach((order) => knownIds.add(order.id));
    seeded = true;
    return [];
  }
  const fresh = orders.filter((order) => !knownIds.has(order.id));
  orders.forEach((order) => knownIds.add(order.id));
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
