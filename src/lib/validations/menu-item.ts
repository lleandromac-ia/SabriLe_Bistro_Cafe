import { z } from "zod";
import { parsePriceInput } from "@/lib/utils/currency";

export const menuItemSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  description: z.string().optional(),
  price: z
    .string()
    .min(1, "Preço obrigatório")
    .refine((val) => {
      const n = parsePriceInput(val);
      return !Number.isNaN(n) && n > 0;
    }, "Preço deve ser maior que zero"),
  category: z.enum(["prato", "bebida"]),
  image_url: z
    .string()
    .url("URL inválida")
    .optional()
    .or(z.literal("")),
  active: z.boolean(),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;