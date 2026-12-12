"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { createOrderAction } from "@/app/actions/orders";
import { getCheckoutProfileAction } from "@/app/actions/customer";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatBRL } from "@/lib/utils/currency";
import { maskCep, maskPhone } from "@/lib/utils/masks";
import {
  checkoutSchema,
  type CheckoutFormData,
} from "@/lib/validations/checkout";
import { saveOrderConfirmation } from "@/lib/order/order-confirmation";
import {
  getStoredCustomerServerSnapshot,
  getStoredCustomerSnapshot,
  saveStoredCustomer,
  storedCustomerToForm,
  subscribeStoredCustomer,
} from "@/lib/customer/storage";
import {
  CASHBACK_DELAY_HOURS,
  CASHBACK_RATE,
  computeCashbackEarned,
  roundMoney,
} from "@/lib/cashback/rules";

export function CheckoutForm() {
  const storedCustomer = useSyncExternalStore(
    subscribeStoredCustomer,
    getStoredCustomerSnapshot,
    getStoredCustomerServerSnapshot,
  );

  return (
    <CheckoutFormFields
      key={storedCustomer?.id ?? "guest"}
      storedCustomer={storedCustomer}
    />
  );
}

function CheckoutFormFields({
  storedCustomer,
}: {
  storedCustomer: ReturnType<typeof getStoredCustomerSnapshot>;
}) {
  const router = useRouter();
  const { lines, subtotal, clearCart } = useCart();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cashbackAvailable, setCashbackAvailable] = useState(0);
  const [cashbackPending, setCashbackPending] = useState(0);
  const [applyCashback, setApplyCashback] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: storedCustomer
      ? storedCustomerToForm(storedCustomer)
      : {
          customer_name: "",
          customer_phone: "",
          customer_email: "",
          cep: "",
          house_number: "",
        },
  });

  const customerId = storedCustomer?.id ?? null;
  const welcomeBack = Boolean(storedCustomer);

  useEffect(() => {
    if (!storedCustomer) return;
    const { id, customer_email } = storedCustomer;
    void getCheckoutProfileAction(id, customer_email).then((profile) => {
      if (!profile) return;
      reset(storedCustomerToForm(profile.customer));
      saveStoredCustomer(profile.customer);
      setCashbackAvailable(profile.cashback.available);
      setCashbackPending(profile.cashback.pending);
    });
  }, [storedCustomer, reset]);

  const discount = applyCashback
    ? roundMoney(Math.min(cashbackAvailable, subtotal))
    : 0;
  const totalToPay = roundMoney(Math.max(0, subtotal - discount));
  const willEarn = useMemo(() => computeCashbackEarned(subtotal), [subtotal]);

  const onSubmit = handleSubmit(async (data) => {
    setSubmitError(null);
    const result = await createOrderAction(
      data,
      lines.map((l) => ({
        menuItemId: l.menuItemId,
        name: l.name,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
      })),
      {
        customerId,
        applyCashback: applyCashback && discount > 0,
      },
    );

    if (!result.success) {
      setSubmitError(result.error);
      return;
    }

    if (result.summary.customer) {
      saveStoredCustomer(result.summary.customer);
    }
    saveOrderConfirmation(result.summary);
    clearCart();
    router.push("/pedido/sucesso");
  });

  if (lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
        <p className="text-neutral-600">Seu carrinho está vazio.</p>
        <Link href="/" className="mt-4 inline-block">
          <Button>Voltar ao cardápio</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-neutral-900">Seus dados</h2>
        {welcomeBack ? (
          <p className="rounded-xl bg-brand/5 px-3 py-2 text-sm text-brand-deep">
            Bem-vindo de volta! Preenchemos seus dados do último pedido.
          </p>
        ) : (
          <p className="text-sm text-neutral-500">
            No primeiro pedido salvamos seu cadastro para agilizar os próximos —
            sem criar senha.
          </p>
        )}

        <Input
          label="Nome completo *"
          {...register("customer_name")}
          error={errors.customer_name?.message}
          autoComplete="name"
        />
        <Input
          label="Telefone *"
          {...register("customer_phone", {
            onChange: (e) =>
              setValue("customer_phone", maskPhone(e.target.value), {
                shouldValidate: true,
              }),
          })}
          error={errors.customer_phone?.message}
          inputMode="tel"
          autoComplete="tel"
        />
        <Input
          label="E-mail *"
          type="email"
          {...register("customer_email")}
          error={errors.customer_email?.message}
          autoComplete="email"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="CEP *"
            {...register("cep", {
              onChange: (e) =>
                setValue("cep", maskCep(e.target.value), {
                  shouldValidate: true,
                }),
            })}
            error={errors.cep?.message}
            inputMode="numeric"
            autoComplete="postal-code"
          />
          <Input
            label="Número *"
            {...register("house_number")}
            error={errors.house_number?.message}
            autoComplete="off"
          />
        </div>

        {cashbackAvailable > 0 ? (
          <label className="flex items-start gap-3 rounded-2xl border border-brand-accent/30 bg-gradient-to-r from-orange-50 to-white p-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              checked={applyCashback}
              onChange={(e) => setApplyCashback(e.target.checked)}
            />
            <span>
              <strong className="text-brand-deep">Usar cashback</strong> de{" "}
              {formatBRL(cashbackAvailable)} neste pedido
              <span className="mt-0.5 block text-neutral-500">
                {Math.round(CASHBACK_RATE * 100)}% das compras, liberado após{" "}
                {CASHBACK_DELAY_HOURS}h.
              </span>
            </span>
          </label>
        ) : cashbackPending > 0 ? (
          <p className="rounded-xl bg-neutral-50 px-3 py-2 text-sm text-neutral-600">
            Você tem {formatBRL(cashbackPending)} de cashback aguardando a
            liberação de {CASHBACK_DELAY_HOURS}h.
          </p>
        ) : null}

        {submitError ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner className="h-5 w-5 border-white/30 border-t-white" />
              Enviando pedido...
            </span>
          ) : (
            "Confirmar pedido"
          )}
        </Button>
      </form>

      <aside className="h-fit rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-neutral-900">Resumo</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((line) => (
            <li
              key={line.menuItemId}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <span className="text-neutral-700">
                {line.quantity}x {line.name}
              </span>
              <span className="font-medium text-neutral-900">
                {formatBRL(line.unitPrice * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{formatBRL(subtotal)}</span>
          </div>
          {discount > 0 ? (
            <div className="flex justify-between font-medium text-green-700">
              <span>Cashback</span>
              <span>− {formatBRL(discount)}</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between pt-1">
            <span className="text-neutral-600">Total</span>
            <span className="text-2xl font-bold text-brand">
              {formatBRL(totalToPay)}
            </span>
          </div>
          <p className="text-xs text-neutral-500">
            Este pedido gera {formatBRL(willEarn)} de cashback, disponível em{" "}
            {CASHBACK_DELAY_HOURS}h para o próximo.
          </p>
        </div>
      </aside>
    </div>
  );
}