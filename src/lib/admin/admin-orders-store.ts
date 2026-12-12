import type { OrderWithItems } from "@/lib/types/database";

type Listener = () => void;

const listeners = new Set<Listener>();
let orders: OrderWithItems[] = [];
let version = 0;
let seeded = false;

function emit() {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeLiveAdminOrders(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLiveAdminOrders() {
  return orders;
}

export function getLiveAdminOrdersVersion() {
  return String(version);
}

export function isLiveAdminOrdersSeeded() {
  return seeded;
}

export function setLiveAdminOrders(next: OrderWithItems[]) {
  orders = next;
  seeded = true;
  emit();
}
