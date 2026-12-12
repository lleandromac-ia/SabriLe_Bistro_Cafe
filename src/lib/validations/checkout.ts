import { z } from "zod";
import { onlyDigits } from "@/lib/utils/masks";
import { BRAZILIAN_STATES } from "@/lib/utils/brazilian-states";

export const checkoutSchema = z.object({
  customer_name: z
    .string()
    .min(2, "Informe seu nome completo")
    .max(120, "Nome muito longo"),
  customer_phone: z
    .string()
    .min(1, "Informe seu telefone")
    .refine((val) => {
      const d = onlyDigits(val);
      return d.length === 10 || d.length === 11;
    }, "Telefone inválido (use DDD + número)"),
  customer_email: z
    .string()
    .min(1, "Informe seu e-mail")
    .email("E-mail inválido"),
  cep: z
    .string()
    .min(1, "Informe o CEP")
    .refine((val) => onlyDigits(val).length === 8, "CEP deve ter 8 dígitos"),
  street: z.string().min(2, "Informe a rua"),
  house_number: z
    .string()
    .min(1, "Informe o número")
    .max(20, "Número muito longo"),
  complement: z.string().max(80, "Complemento muito longo").optional().or(z.literal("")),
  neighborhood: z.string().min(2, "Informe o bairro"),
  city: z.string().min(2, "Informe a cidade"),
  state: z
    .string()
    .refine(
      (val) => BRAZILIAN_STATES.includes(val as (typeof BRAZILIAN_STATES)[number]),
      "Selecione a UF",
    ),
  notes: z.string().max(500, "Observação muito longa").optional().or(z.literal("")),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const emptyCheckoutValues: CheckoutFormData = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  cep: "",
  street: "",
  house_number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  notes: "",
};