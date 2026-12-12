"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getAdminOrdersAction } from "@/app/actions/admin-orders";
import {
  ingestOrders,
  reportFreshOrders,
  subscribeFreshOrders,
} from "@/lib/admin/new-orders-store";
import {
  isAdminSoundEnabled,
  playOrderBell,
  setAdminSoundEnabled,
  unlockOrderBell,
} from "@/lib/admin/order-bell";
import { createClient } from "@/lib/supabase/client";
import { formatBRL } from "@/lib/utils/currency";
import type { OrderWithItems } from "@/lib/types/database";

const POLL_MS = 4000;

function snapshotOf(orders: OrderWithItems[]) {
  return orders
    .map((o) => `${o.id}:${o.status}:${o.order_items.length}`)
    .join("|");
}

export function AdminOrderAlerts() {
  const router = useRouter();
  const lastSnapshot = useRef("");
  const reloadTimer = useRef<number | null>(null);
  const titleTimer = useRef<number | null>(null);
  const defaultTitle = useRef("");
  const [soundOn, setSoundOn] = useState(true);
  const [toast, setToast] = useState<{ names: string[]; total: number } | null>(
    null,
  );
  const [needsGesture, setNeedsGesture] = useState(false);

  useEffect(() => {
    setSoundOn(isAdminSoundEnabled());
    defaultTitle.current = document.title;
  }, []);

  const announce = useCallback((fresh: OrderWithItems[]) => {
    if (!fresh.length) return;
    playOrderBell();
    const names = fresh.map((o) => o.customer_name);
    const total = fresh.reduce((acc, o) => acc + Number(o.total), 0);
    setToast({ names, total });
    window.setTimeout(() => setToast(null), 8000);
    document.title = fresh.length > 1 ? "🔔 Novos pedidos" : "🔔 Novo pedido";
    if (titleTimer.current) window.clearTimeout(titleTimer.current);
    titleTimer.current = window.setTimeout(() => {
      document.title = defaultTitle.current;
    }, 12000);
  }, []);

  const reload = useCallback(
    async (forceRefresh = false) => {
      const result = await getAdminOrdersAction();
      if (!result.success) return;

      const fresh = ingestOrders(result.orders);
      const snap = snapshotOf(result.orders);
      const changed = snap !== lastSnapshot.current;
      lastSnapshot.current = snap;

      if (fresh.length) {
        reportFreshOrders(fresh);
        router.refresh();
        return;
      }
      if (forceRefresh || changed) router.refresh();
    },
    [announce, router],
  );

  const scheduleReload = useCallback(
    (delay = 500) => {
      if (reloadTimer.current) window.clearTimeout(reloadTimer.current);
      reloadTimer.current = window.setTimeout(() => {
        void reload(true);
      }, delay);
    },
    [reload],
  );

  useEffect(() => subscribeFreshOrders(announce), [announce]);

  useEffect(() => {
    void reload();
    const poll = window.setInterval(() => {
      void reload();
    }, POLL_MS);

    let supabase: ReturnType<typeof createClient> | null = null;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      supabase = createClient();
      channel = supabase
        .channel("admin-kitchen-orders")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          (payload) => {
            scheduleReload(payload.eventType === "INSERT" ? 600 : 200);
          },
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "order_items" },
          () => scheduleReload(350),
        )
        .subscribe();
    } catch (err) {
      console.error(err);
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    document.addEventListener("visibilitychange", onVisible);

    const unlock = () => {
      void unlockOrderBell().then((ok) => setNeedsGesture(!ok && isAdminSoundEnabled()));
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    void unlockOrderBell().then((ok) => {
      if (!ok && isAdminSoundEnabled()) setNeedsGesture(true);
    });

    return () => {
      window.clearInterval(poll);
      if (reloadTimer.current) window.clearTimeout(reloadTimer.current);
      if (titleTimer.current) window.clearTimeout(titleTimer.current);
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("pointerdown", unlock);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [reload, scheduleReload]);

  const toggleSound = async () => {
    const next = !soundOn;
    setAdminSoundEnabled(next);
    setSoundOn(next);
    setNeedsGesture(false);
    if (next) {
      const ok = await unlockOrderBell();
      setNeedsGesture(!ok);
      playOrderBell();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void toggleSound()}
        title={soundOn ? "Silenciar alerta de pedidos" : "Ativar alerta de pedidos"}
        aria-pressed={soundOn}
        className={`relative inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${
          soundOn
            ? "bg-amber-50 text-amber-800 hover:bg-amber-100"
            : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
        }`}
      >
        <span aria-hidden className={toast ? "inline-block animate-bounce" : ""}>
          🔔
        </span>
        <span className="hidden sm:inline">{soundOn ? "Som on" : "Som off"}</span>
      </button>

      {needsGesture && soundOn ? (
        <p className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2 text-sm text-white shadow-lg">
          Clique na tela para ativar o sino de novos pedidos
        </p>
      ) : null}

      {toast ? (
        <div
          role="status"
          className="fixed right-4 top-20 z-50 max-w-sm rounded-2xl border border-amber-200 bg-white p-4 shadow-xl"
        >
          <p className="text-sm font-bold text-brand">🔔 Novo pedido</p>
          <p className="mt-1 text-sm text-neutral-800">
            {toast.names.join(", ")} · {formatBRL(toast.total)}
          </p>
        </div>
      ) : null}
    </>
  );
}

