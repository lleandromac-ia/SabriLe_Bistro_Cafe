/** Regras iniciais de cashback — fáceis de ajustar depois. */
export const CASHBACK_RATE = 0.1;
export const CASHBACK_DELAY_HOURS = 24;

export function computeCashbackEarned(subtotal: number): number {
  return Math.round(subtotal * CASHBACK_RATE * 100) / 100;
}

export function cashbackAvailableAt(from = new Date()): Date {
  return new Date(from.getTime() + CASHBACK_DELAY_HOURS * 60 * 60 * 1000);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}