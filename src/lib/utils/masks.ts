export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Máscara brasileira: (11) 98765-4321 ou (11) 3456-7890 */
export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{0,2})/, "($1")
      .replace(/^\((\d{2})(\d{0,4})/, "($1) $2")
      .replace(/(\d{4})(\d{0,4})$/, "$1-$2")
      .replace(/-$/, "");
  }
  return digits
    .replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3")
    .trim();
}

/** CEP: 12345-678 */
export function maskCep(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}