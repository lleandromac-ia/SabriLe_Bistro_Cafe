import { onlyDigits } from "@/lib/utils/masks";

export interface ViaCepAddress {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

/** Consulta o ViaCEP e devolve rua, bairro, cidade e UF. */
export async function fetchAddressByCep(
  cep: string,
): Promise<ViaCepAddress | null> {
  const normalized = onlyDigits(cep);
  if (normalized.length !== 8) return null;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${normalized}/json/`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      erro?: boolean;
      logradouro?: string;
      bairro?: string;
      localidade?: string;
      uf?: string;
    };
    if (data.erro) return null;
    return {
      street: (data.logradouro ?? "").trim(),
      neighborhood: (data.bairro ?? "").trim(),
      city: (data.localidade ?? "").trim(),
      state: (data.uf ?? "").trim().toUpperCase(),
    };
  } catch {
    return null;
  }
}