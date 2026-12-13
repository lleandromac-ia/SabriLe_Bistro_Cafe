import { headers } from "next/headers";
import { getPublicSiteUrl } from "@/lib/infinitepay/client";

/** Origem do browser do cliente — o retorno da Infinite Pay precisa voltar aqui. */
export async function getCustomerOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return getPublicSiteUrl();
  const proto =
    h.get("x-forwarded-proto") ??
    (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`.replace(/\/$/, "");
}
