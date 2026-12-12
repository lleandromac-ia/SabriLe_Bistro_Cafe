/** Formata valores monetários em Real (pt-BR). */
export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/** Converte string de preço (ex.: "12,90") para número. */
export function parsePriceInput(value: string): number {
  const normalized = value.replace(/\./g, "").replace(",", ".").trim();
  return Number.parseFloat(normalized);
}