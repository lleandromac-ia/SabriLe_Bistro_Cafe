import { z } from "zod";
import { onlyDigits } from "@/lib/utils/masks";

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
  house_number: z
    .string()
    .min(1, "Informe o número da casa ou apartamento")
    .max(20, "Número muito longo"),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;