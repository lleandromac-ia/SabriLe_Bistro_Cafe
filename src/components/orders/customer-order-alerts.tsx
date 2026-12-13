"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
import { normalizeOrderCode, toTrackedOrder, type TrackedOrder } from "@/lib/orders/code";
import {
  getCustomerOrders,
  getWatchedOrderCodes,
  ingestCustomerOrders,
  subscribeCustomerOrders,
} from "@/lib/orders/customer-live-store";
import {
  ORDER_BROADCAST_EVENT,
  orderTopic,
  parseOrderRealtimePayload,
} from "@/lib/orders/realtime";
import { createClient } from "@/lib/supabase/client";
import { ORDER_STATUS_LABELS } from "@/lib/types/database";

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
  const refreshRef = useRef<() => Promise<void>>(async () => {});

  const announce = useCallback((changed: TrackedOrder[]) => {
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
  }, []);

  const refresh = useCallback(async () => {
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
    if (!collected.length && getCustomerOrders().length) return;
    if (!stored && !collected.length && getWatchedOrderCodes().length === 0) {
      return;
    }
    const changed = ingestCustomerOrders(collected);
    if (changed.length) announce(changed);
  }, [announce, stored]);

  refreshRef.current = refresh;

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
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch (error) {
      console.error(error);
      return;
    }

    const channels = new Map<
      string,
      ReturnType<ReturnType<typeof createClient>["channel"]>
    >();

    async function handleRaw(raw: unknown) {
      const event = parseOrderRealtimePayload(raw);
      if (!event) {
        await refreshRef.current();
        return;
      }
      const existing = getCustomerOrders().find(
        (order) =>
          order.id === event.id ||
          normalizeOrderCode(order.code) === normalizeOrderCode(event.code),
      );
      if (existing) {
        const changed = ingestCustomerOrders([
          {
            ...existing,
            status: event.status,
            paymentStatus:
              event.status === "aguardando_pagamento"
                ? existing.paymentStatus
                : existing.paymentStatus === "pending"
                  ? "paid"
                  : existing.paymentStatus,
          },
        ]);
        if (changed.length) announce(changed);
        return;
      }
      await refreshRef.current();
    }

    function syncChannels() {
      const topics = new Set<string>();
      for (const code of getWatchedOrderCodes()) {
        topics.add(orderTopic(code));
      }
      for (const order of getCustomerOrders()) {
        topics.add(orderTopic(order.id));
      }

      for (const [topic, channel] of channels) {
        if (topics.has(topic)) continue;
        void supabase.removeChannel(channel);
        channels.delete(topic);
      }

      for (const topic of topics) {
        if (channels.has(topic)) continue;
        const channel = supabase
          .channel(topic)
          .on("broadcast", { event: ORDER_BROADCAST_EVENT }, ({ payload }) => {
            void handleRaw(payload);
          })
          .subscribe((status) => {
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
              void refreshRef.current();
            }
          });
        channels.set(topic, channel);
      }
    }

    syncChannels();
    const unsubscribe = subscribeCustomerOrders(syncChannels);

    return () => {
      unsubscribe();
      channels.forEach((channel) => {
        void supabase.removeChannel(channel);
      });
      channels.clear();
    };
  }, [announce, stored]);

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
