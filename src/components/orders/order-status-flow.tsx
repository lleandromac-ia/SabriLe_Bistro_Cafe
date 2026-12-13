import {
  ORDER_FLOW_STEPS,
  flowStepIndex,
} from "@/lib/orders/status-flow";
import type { OrderStatus } from "@/lib/types/database";

export function OrderStatusFlow({ status }: { status: OrderStatus }) {
  if (status === "cancelado") {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3">
        <p className="text-sm font-bold text-red-800">Pedido cancelado</p>
        <p className="mt-0.5 text-xs text-red-700">
          Este pedido não segue mais na fila da cozinha.
        </p>
      </div>
    );
  }

  if (status === "aguardando_pagamento") {
    return (
      <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
        <p className="text-sm font-bold text-amber-900">Aguardando pagamento</p>
        <p className="mt-0.5 text-xs text-amber-800">
          Assim que a Infinite Pay confirmar, a cozinha recebe o pedido.
        </p>
      </div>
    );
  }

  const current = flowStepIndex(status);

  return (
    <ol className="space-y-0">
      {ORDER_FLOW_STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const upcoming = index > current;
        const last = index === ORDER_FLOW_STEPS.length - 1;

        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? "bg-brand text-white"
                    : active
                      ? "bg-brand text-white ring-4 ring-brand/20"
                      : "border-2 border-neutral-200 bg-white text-neutral-400"
                }`}
              >
                {done ? "✓" : index + 1}
              </span>
              {last ? null : (
                <span
                  className={`my-1 w-0.5 flex-1 min-h-5 rounded-full ${
                    done ? "bg-brand" : "bg-neutral-200"
                  }`}
                />
              )}
            </div>
            <div className={`pb-4 ${last ? "pb-0" : ""}`}>
              <p
                className={`text-sm font-bold ${
                  upcoming ? "text-neutral-400" : "text-brand-deep"
                }`}
              >
                {step.label}
                {active ? (
                  <span className="ml-2 align-middle rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
                    agora
                  </span>
                ) : null}
              </p>
              <p
                className={`text-xs ${
                  upcoming ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                {step.hint}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
