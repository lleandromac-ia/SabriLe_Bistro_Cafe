"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { createOrderAction } from "@/app/actions/orders";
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

export function CheckoutForm() {
  const router = useRouter();
  const { lines, subtotal, clearCart } = useCart();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      cep: "",
      house_number: "",
    },
  });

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
    );

    if (!result.success) {
      setSubmitError(result.error);
      return;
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
        <p className="text-sm text-neutral-500">
          Usaremos estas informações para entrega e contato sobre o pedido.
        </p>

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
        <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
          <span className="text-neutral-600">Total</span>
          <span className="text-2xl font-bold text-brand">
            {formatBRL(subtotal)}
          </span>
        </div>
      </aside>
    </div>
  );
}