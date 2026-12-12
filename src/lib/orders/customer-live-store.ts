import type { TrackedOrder } from "@/lib/orders/code";
import type { OrderStatus } from "@/lib/types/database";

type Listener = () => void;

const listeners = new Set<Listener>();
const watchedCodes = new Set<string>();
const lastStatus = new Map<string, OrderStatus>();
const highlighted = new Set<string>();

let orders: TrackedOrder[] = [];
let version = 0;
let seeded = false;

function emit() {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeCustomerOrders(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCustomerOrders() {
  return orders;
}

export function getCustomerOrdersVersion() {
  return String(version);
}

export function isCustomerOrdersSeeded() {
  return seeded;
}

export function watchOrderCode(code: string) {
  const hex = code.replace(/[^a-f0-9]/gi, "").toLowerCase().slice(0, 8);
  if (hex.length < 8) return;
  const key = `#${hex}`;
  if (watchedCodes.has(key)) return;
  watchedCodes.add(key);
  emit();
}

export function getWatchedOrderCodes() {
  return [...watchedCodes];
}

export function getHighlightedStatusIds() {
  return [...highlighted].join(",");
}

export function subscribeHighlightedStatus(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Primeira carga só memoriza status; as seguintes devolvem pedidos cujo status mudou. */
export function ingestCustomerOrders(next: TrackedOrder[]): TrackedOrder[] {
  const byId = new Map(orders.map((order) => [order.id, order]));
  next.forEach((order) => byId.set(order.id, order));
  const merged = [...byId.values()].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  if (!seeded) {
    merged.forEach((order) => lastStatus.set(order.id, order.status));
    orders = merged;
    seeded = true;
    emit();
    return [];
  }

  const changed = merged.filter((order) => {
    const previous = lastStatus.get(order.id);
    return previous !== undefined && previous !== order.status;
  });

  merged.forEach((order) => lastStatus.set(order.id, order.status));
  orders = merged;

  if (changed.length) {
    changed.forEach((order) => highlighted.add(order.id));
    window.setTimeout(() => {
      changed.forEach((order) => highlighted.delete(order.id));
      emit();
    }, 12000);
  }

  emit();
  return changed;
}
