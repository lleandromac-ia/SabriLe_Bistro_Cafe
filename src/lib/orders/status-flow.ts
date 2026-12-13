import type { OrderStatus } from "@/lib/types/database";

export const ORDER_FLOW_STEPS = [
  {
    id: "novo" as const,
    label: "Pedido recebido",
    hint: "A cozinha já tem o seu pedido",
  },
  {
    id: "em_preparo" as const,
    label: "Em preparo",
    hint: "Estamos preparando com carinho",
  },
  {
    id: "saiu_para_entrega" as const,
    label: "Saiu para entrega",
    hint: "A caminho do seu endereço",
  },
  {
    id: "entregue" as const,
    label: "Entregue",
    hint: "Bom apetite!",
  },
];

export type FlowStepId = (typeof ORDER_FLOW_STEPS)[number]["id"];

export function flowStepIndex(status: OrderStatus) {
  if (status === "cancelado" || status === "aguardando_pagamento") return -1;
  return ORDER_FLOW_STEPS.findIndex((step) => step.id === status);
}
