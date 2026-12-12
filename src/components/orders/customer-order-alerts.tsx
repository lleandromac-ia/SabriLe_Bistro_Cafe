"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getMyOrdersAction } from "@/app/actions/my-orders";
import { getOrderByCodeAction } from "@/app/actions/track-order";
import {
  playCustomerBell,
  unlockOrderBell,
} from "@/lib/admin/order-bell";
import {
  getStoredCustomerServerSnapshot,
  getStoredCustomerSnapshot,
  subscribeStoredCustomer,
} from "@/lib/customer/storage";
import { toTrackedOrder, type TrackedOrder } from "@/lib/orders/code";
import {
  getCustomerOrders,
  getWatchedOrderCodes,
  ingestCustomerOrders,
} from "@/lib/orders/customer-live-store";
import { ORDER_STATUS_LABELS } from "@/lib/types/database";

const POLL_MS = 2500;
const PAGE_TITLE = "SabriLê Café & Bistrô";

export function CustomerOrderAlerts() {
  const stored = useSyncExternalStore(
    subscribeStoredCustomer,
    getStoredCustomerSnapshot,
    getStoredCustomerServerSnapshot,
  );
  const [toast, setToast] = useState<{
    code: string;
    label: string;
  } | null>(null);
  const defaultTitle = useRef(PAGE_TITLE);

  useEffect(() => {
    const current = document.title;
    if (!current || current === "[object Object]" || current.startsWith("🔔")) {
      document.title = PAGE_TITLE;
      defaultTitle.current = PAGE_TITLE;
    } else {
      defaultTitle.current = current;
    }
    const unlock = () => {
      void unlockOrderBell();
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    void unlockOrderBell();
    return () => document.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const collected: TrackedOrder[] = [];
      if (stored) {
        const list = await getMyOrdersAction(stored.customer_email, stored.id);
        collected.push(...list.map(toTrackedOrder));
      }
      for (const code of getWatchedOrderCodes()) {
        if (
          collected.some(
            (order) => order.code.toLowerCase() === code.toLowerCase(),
          )
        ) {
          continue;
        }
        const result = await getOrderByCodeAction(code);
        if (result.success) collected.push(result.order);
      }
      if (cancelled) return;
      if (!collected.length && getCustomerOrders().length) return;
      if (!stored && !collected.length && getWatchedOrderCodes().length === 0) {
        return;
      }
      const changed = ingestCustomerOrders(collected);
      if (!changed.length) return;
      playCustomerBell();
      const latest = changed[0];
      const label = ORDER_STATUS_LABELS[latest.status] ?? latest.status;
      setToast({
        code: latest.code,
        label,
      });
      document.title = `🔔 ${latest.code} · ${label}`;
      window.setTimeout(() => {
        setToast(null);
        document.title =
          typeof defaultTitle.current === "string" &&
          defaultTitle.current !== "[object Object]"
            ? defaultTitle.current
            : PAGE_TITLE;
      }, 7000);
    }

    void refresh();
    const poll = window.setInterval(() => {
      void refresh();
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(poll);
    };
  }, [stored]);

  if (!toast) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(var(--app-tabbar)+env(safe-area-inset-bottom)+0.75rem)] z-50 mx-auto max-w-sm rounded-2xl border border-brand/20 bg-white p-4 shadow-2xl md:inset-x-auto md:bottom-auto md:right-4 md:top-20"
    >
      <p className="text-sm font-bold text-brand">🔔 Pedido atualizado</p>
      <p className="mt-1 text-sm text-neutral-800">
        {toast.code} agora está <strong>{toast.label}</strong>
      </p>
    </div>
  );
}
