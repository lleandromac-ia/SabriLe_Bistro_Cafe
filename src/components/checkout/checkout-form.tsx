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
import { maskCep, maskPhone, onlyDigits } from "@/lib/utils/masks";
import { BRAZILIAN_STATES } from "@/lib/utils/brazilian-states";
import { fetchAddressByCep } from "@/lib/integrations/viacep";
import {
  checkoutSchema,
  emptyCheckoutValues,
  type CheckoutFormData,
} from "@/lib/validations/checkout";
import { saveOrderConfirmation } from "@/lib/order/order-confirmation";
import { PaymentRedirectScreen } from "@/components/checkout/payment-redirect-screen";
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

const fieldClass =
  "min-h-11 w-full rounded-xl border border-[#e8d5c4] bg-white px-3 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-brand-warm focus:ring-2 focus:ring-brand-warm/20";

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
  const [cepError, setCepError] = useState<string | null>(null);
  const [cepLoading, setCepLoading] = useState(false);
  const [cashbackAvailable, setCashbackAvailable] = useState(0);
  const [cashbackPending, setCashbackPending] = useState(0);
  const [applyCashback, setApplyCashback] = useState(true);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    getValues,
    reset,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: storedCustomer
      ? storedCustomerToForm(storedCustomer)
      : emptyCheckoutValues,
  });

  const customerId = storedCustomer?.id ?? null;
  const welcomeBack = Boolean(storedCustomer);
  useEffect(() => {
    if (!storedCustomer) return;
    const { id, customer_email } = storedCustomer;
    let cancelled = false;
    void getCheckoutProfileAction(id, customer_email).then((profile) => {
      if (!profile || cancelled) return;
      reset({
        ...storedCustomerToForm(profile.customer),
        notes: getValues("notes"),
      });
      saveStoredCustomer(profile.customer);
      setCashbackAvailable(profile.cashback.available);
      setCashbackPending(profile.cashback.pending);
    });
    return () => {
      cancelled = true;
    };
  }, [storedCustomer?.id, storedCustomer?.customer_email, getValues, reset]);

  const lookupCep = async (masked: string) => {
    const digits = onlyDigits(masked);
    if (digits.length !== 8) {
      setCepError(null);
      setCepLoading(false);
      return;
    }
    setCepLoading(true);
    setCepError(null);
    const address = await fetchAddressByCep(digits);
    setCepLoading(false);
    if (!address) {
      setCepError("CEP não encontrado. Confira os dígitos.");
      return;
    }
    setValue("street", address.street, { shouldValidate: true });
    setValue("neighborhood", address.neighborhood, { shouldValidate: true });
    setValue("city", address.city, { shouldValidate: true });
    setValue("state", address.state, { shouldValidate: true });
  };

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
    if (result.summary.checkoutUrl) {
      setCheckoutUrl(result.summary.checkoutUrl);
      return;
    }
    router.push("/pedido/sucesso");
  });

  if (checkoutUrl) {
    return <PaymentRedirectScreen checkoutUrl={checkoutUrl} />;
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
        <p className="text-neutral-600">Seu carrinho está vazio.</p>
        <Link href="/cardapio" className="mt-4 inline-block">
          <Button>Voltar ao cardápio</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={onSubmit} className="space-y-4">
        {welcomeBack ? (
          <p className="rounded-xl bg-brand/5 px-3 py-2 text-sm text-brand-deep">
            Bem-vindo de volta! Preenchemos seus dados do último pedido.
          </p>
        ) : null}

        <section className="space-y-4 rounded-2xl border border-[#ead9c8] bg-white p-5">
          <Input
            label="Nome completo *"
            {...register("customer_name")}
            error={errors.customer_name?.message}
            autoComplete="name"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="E-mail *"
              type="email"
              {...register("customer_email")}
              error={errors.customer_email?.message}
              autoComplete="email"
            />
            <Input
              label="Telefone *"
              placeholder="(00) 00000-0000"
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
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-[#ead9c8] bg-white p-5">
          <h2 className="text-lg font-bold text-brand-deep">Endereço de entrega</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Input
                label="CEP *"
                placeholder="00000-000"
                {...register("cep", {
                  onChange: (e) => {
                    const masked = maskCep(e.target.value);
                    setValue("cep", masked, { shouldValidate: true });
                    void lookupCep(masked);
                  },
                })}
                error={errors.cep?.message ?? cepError ?? undefined}
                inputMode="numeric"
                autoComplete="postal-code"
              />
              {cepLoading ? (
                <p className="mt-1 text-xs text-neutral-500">Consultando ViaCEP…</p>
              ) : (
                <p className="mt-1 text-xs text-neutral-500">
                  Digite o CEP para preencher rua, bairro, cidade e UF.
                </p>
              )}
            </div>
            <Input
              label="Rua *"
              {...register("street")}
              error={errors.street?.message}
              autoComplete="street-address"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Número *"
              {...register("house_number")}
              error={errors.house_number?.message}
            />
            <Input
              label="Complemento"
              placeholder="Apto, bloco, referência..."
              {...register("complement")}
              error={errors.complement?.message}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr_5.5rem]">
            <Input
              label="Bairro *"
              {...register("neighborhood")}
              error={errors.neighborhood?.message}
            />
            <Input
              label="Cidade *"
              {...register("city")}
              error={errors.city?.message}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="state" className="text-sm font-medium text-neutral-800">
                UF *
              </label>
              <select
                id="state"
                className={fieldClass}
                {...register("state")}
              >
                <option value="">--</option>
                {BRAZILIAN_STATES.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
              {errors.state?.message ? (
                <span className="text-sm text-red-600">{errors.state.message}</span>
              ) : null}
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-[#ead9c8] bg-white p-5">
          <h2 className="text-lg font-bold text-brand-deep">Observações do pedido</h2>
          <label htmlFor="order-notes" className="sr-only">
            Observações do pedido
          </label>
          <textarea
            id="order-notes"
            rows={4}
            className="relative z-10 min-h-28 w-full resize-y rounded-xl border border-[#e8d5c4] bg-white px-3 py-2.5 text-base leading-relaxed text-neutral-900 caret-neutral-900 outline-none [field-sizing:fixed] placeholder:text-neutral-400 focus:border-brand-warm focus:ring-2 focus:ring-brand-warm/20"
            placeholder="Algo que devemos saber? (ex.: troco para R$ 100, interfone quebrado...)"
            autoComplete="off"
            {...register("notes")}
          />
          {errors.notes?.message ? (
            <span className="text-sm text-red-600">{errors.notes.message}</span>
          ) : null}
        </section>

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
              Preparando pagamento...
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