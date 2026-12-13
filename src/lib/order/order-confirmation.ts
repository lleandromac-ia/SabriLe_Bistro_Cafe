import type { CreatedOrderSummary } from "@/app/actions/orders";

export const ORDER_CONFIRMATION_KEY = "sabrile-last-order";

let cachedSummary: CreatedOrderSummary | null | undefined;

function readSummaryOnce(): CreatedOrderSummary | null {
  if (cachedSummary !== undefined) {
    return cachedSummary;
  }

  if (typeof window === "undefined") {
    cachedSummary = null;
    return null;
  }

  try {
    const raw = sessionStorage.getItem(ORDER_CONFIRMATION_KEY);
    if (!raw) {
      cachedSummary = null;
      return null;
    }
    cachedSummary = JSON.parse(raw) as CreatedOrderSummary;
    sessionStorage.removeItem(ORDER_CONFIRMATION_KEY);
    return cachedSummary;
  } catch {
    cachedSummary = null;
    return null;
  }
}

export function subscribeOrderConfirmation() {
  return () => {};
}

export function getOrderConfirmationSnapshot() {
  return readSummaryOnce();
}

export function getOrderConfirmationServerSnapshot() {
  return null;
}

export function peekOrderConfirmation(): CreatedOrderSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ORDER_CONFIRMATION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CreatedOrderSummary;
  } catch {
    return null;
  }
}

export function saveOrderConfirmation(summary: CreatedOrderSummary) {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(ORDER_CONFIRMATION_KEY, JSON.stringify(summary));
    cachedSummary = undefined;
  }
}