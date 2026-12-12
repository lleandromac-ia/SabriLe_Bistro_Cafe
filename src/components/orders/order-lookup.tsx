"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { getOrderByCodeAction } from "@/app/actions/track-order";
import type { TrackedOrder } from "@/lib/orders/code";
import { getMyOrdersAction } from "@/app/actions/my-orders";
import { OrderTrackingCard } from "@/components/orders/order-tracking-card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  getStoredCustomerSnapshot,
  getStoredCustomerServerSnapshot,
  subscribeStoredCustomer,
} from "@/lib/customer/storage";
import { formatOrderCode, normalizeOrderCode } from "@/lib/orders/code";
import {
  getCustomerOrders,
  getCustomerOrdersVersion,
  subscribeCustomerOrders,
  watchOrderCode,
} from "@/lib/orders/customer-live-store";

export function OrderLookup() {
  const searchParams = useSearchParams();
  const stored = useSyncExternalStore(
    subscribeStoredCustomer,
    getStoredCustomerSnapshot,
    getStoredCustomerServerSnapshot,
  );
  const initial = searchParams.get("codigo");
  const [code, setCode] = useState(() =>
    initial ? `#${normalizeOrderCode(initial).slice(0, 8)}` : "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [recents, setRecents] = useState<{ code: string; id: string }[]>([]);
  const liveVersion = useSyncExternalStore(
    subscribeCustomerOrders,
    getCustomerOrdersVersion,
    () => "0",
  );
  const liveMatch = order
    ? getCustomerOrders().find(
        (item) => item.id === order.id || item.code === order.code,
      )
    : null;
  const displayed = liveMatch ?? order;
  const recentsShown = getCustomerOrders().length
    ? getCustomerOrders()
        .slice(0, 6)
        .map((item) => ({ id: item.id, code: item.code }))
    : recents;
  void liveVersion;

  const lookup = useCallback(async (raw: string, silent = false) => {
    const normalized = normalizeOrderCode(raw);
    if (normalized.length < 8) {
      if (!silent) {
        setError("Digite o código com 8 caracteres, como no comprovante (#1964c008).");
      }
      return;
    }
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    const result = await getOrderByCodeAction(raw);
    if (!silent) setLoading(false);
    if (!result.success) {
      if (!silent) {
        setOrder(null);
        setError(result.error);
      }
      return;
    }
    setError(null);
    setOrder(result.order);
    setCode(result.order.code);
    watchOrderCode(result.order.code);
  }, []);

  useEffect(() => {
    const fromUrl = searchParams.get("codigo");
    if (fromUrl) void lookup(fromUrl);
  }, [searchParams, lookup]);

  useEffect(() => {
    if (!stored) return;
    void getMyOrdersAction(stored.customer_email, stored.id).then((list) => {
      setRecents(
        list.slice(0, 6).map((item) => ({
          id: item.id,
          code: formatOrderCode(item.id),
        })),
      );
    });
  }, [stored]);

  return (
    <section id="consultar" className="scroll-mt-24">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
        Consultar pedido
      </p>
      <h2 className="mt-1 text-2xl font-bold text-brand-deep">
        Acompanhe pelo código
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Use o código gerado com <strong>#</strong>{" "}
        (ex.: {recentsShown[0]?.code ?? "#1964c008"}) para ver o andamento: recebido,
        em preparo, saiu para entrega e entregue.
      </p>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void lookup(code);
        }}
      >
        <label htmlFor="order-code" className="sr-only">
          Código do pedido
        </label>
        <input
          id="order-code"
          value={code}
          onChange={(event) => {
            const hex = normalizeOrderCode(event.target.value).slice(0, 8);
            setCode(hex ? `#${hex}` : "");
          }}
          placeholder="#1964c008"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 flex-1 rounded-xl border border-[#e8d5c4] bg-white px-4 font-mono text-base tracking-wide text-neutral-900 outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-neutral-400 focus:border-brand-warm focus:ring-2 focus:ring-brand-warm/20"
        />
        <Button type="submit" size="lg" disabled={loading} className="sm:w-40">
          {loading ? <Spinner className="h-5 w-5 border-white/30 border-t-white" /> : "Buscar"}
        </Button>
      </form>

      {recentsShown.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {recentsShown.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCode(item.code);
                void lookup(item.code);
              }}
              className="rounded-full border border-[#ead9c8] bg-white px-3 py-1 font-mono text-xs font-semibold text-brand-deep hover:border-brand"
            >
              {item.code}
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {displayed ? (
        <div className="mt-5">
          <OrderTrackingCard order={displayed} />
        </div>
      ) : null}
    </section>
  );
}
