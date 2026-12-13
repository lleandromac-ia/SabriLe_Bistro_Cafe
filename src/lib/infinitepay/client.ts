import { onlyDigits } from "@/lib/utils/masks";
import type { CheckoutFormData } from "@/lib/validations/checkout";

export interface InfinitePayCartLine {
  name: string;
  unitPrice: number;
  quantity: number;
}

const LINKS_URL = "https://api.checkout.infinitepay.io/links";
const PAYMENT_CHECK_URL = "https://api.checkout.infinitepay.io/payment_check";

export interface InfinitePayLinkItem {
  quantity: number;
  price: number;
  description: string;
}

export interface InfinitePayLinkResult {
  url: string;
  slug?: string;
}

export interface InfinitePayPaymentCheck {
  success: boolean;
  paid: boolean;
  amount?: number;
  paid_amount?: number;
  installments?: number;
  capture_method?: string;
}

export function getPublicSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3434"
  );
}

function apiKey() {
  return process.env.INFINITEPAY_API_KEY?.trim() || "";
}

function handle() {
  return process.env.INFINITEPAY_HANDLE?.trim().replace(/^\$/, "") || "";
}

function toE164Br(phone: string) {
  const digits = onlyDigits(phone);
  if (digits.startsWith("55")) return `+${digits}`;
  return `+55${digits}`;
}

/** Preço unitário em centavos; soma das linhas = total cobrado. */
export function cartToInfinitePayItems(
  items: InfinitePayCartLine[],
  totalToCharge: number,
): InfinitePayLinkItem[] {
  const lines = items.map((item) => ({
    name: item.name,
    quantity: Math.max(1, item.quantity),
    lineCents: Math.round(item.unitPrice * item.quantity * 100),
  }));
  const originalSum = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const target = Math.max(100, Math.round(totalToCharge * 100));

  if (!lines.length) {
    return [{ quantity: 1, price: target, description: "Pedido SabriLê" }];
  }

  if (originalSum <= 0) {
    const share = Math.max(1, Math.floor(target / lines.length));
    return lines.map((line, index) => ({
      quantity: line.quantity,
      price:
        index === lines.length - 1
          ? Math.max(1, target - share * (lines.length - 1))
          : share,
      description: line.name,
    }));
  }

  let allocated = 0;
  return lines.map((line, index) => {
    const lineTarget =
      index === lines.length - 1
        ? target - allocated
        : Math.round((line.lineCents / originalSum) * target);
    if (index < lines.length - 1) allocated += lineTarget;
    const unit = Math.max(1, Math.round(lineTarget / line.quantity));
    return {
      quantity: line.quantity,
      price: unit,
      description: line.name,
    };
  });
}

function extractCheckoutUrl(body: unknown): InfinitePayLinkResult | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;
  const data =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;
  const urlCandidate = [data.url, data.checkout_url, data.link, root.url].find(
    (value) => typeof value === "string" && value.startsWith("http"),
  );
  if (!urlCandidate || typeof urlCandidate !== "string") return null;
  const slug =
    typeof data.slug === "string"
      ? data.slug
      : typeof data.invoice_slug === "string"
        ? data.invoice_slug
        : undefined;
  return { url: urlCandidate, slug };
}

export async function createInfinitePayCheckoutLink(input: {
  orderId: string;
  items: InfinitePayCartLine[];
  total: number;
  form: CheckoutFormData;
  redirectUrl: string;
}): Promise<{ success: true; result: InfinitePayLinkResult } | { success: false; error: string }> {
  const key = apiKey();
  if (!key) {
    return {
      success: false,
      error:
        "Configure INFINITEPAY_API_KEY no .env.local para gerar o pagamento.",
    };
  }

  const site = getPublicSiteUrl();
  const payload: Record<string, unknown> = {
    order_nsu: input.orderId,
    items: cartToInfinitePayItems(input.items, input.total),
    redirect_url: input.redirectUrl,
    webhook: {
      url: `${site}/api/infinitepay/webhook`,
      events: ["paid", "canceled", "refunded", "payment_failed"],
    },
    customer: {
      name: input.form.customer_name.trim(),
      email: input.form.customer_email.trim().toLowerCase(),
      phone_number: toE164Br(input.form.customer_phone),
    },
    address: {
      cep: onlyDigits(input.form.cep),
      street: input.form.street.trim(),
      number: input.form.house_number.trim(),
      neighborhood: input.form.neighborhood.trim(),
      city: input.form.city.trim(),
      state: input.form.state.trim().toUpperCase(),
      complement: input.form.complement?.trim() || undefined,
    },
    options: {
      single_payment: true,
      require_delivery_address: false,
      payment_methods_enabled: ["credit_card", "pix"],
    },
  };

  const tag = handle();
  if (tag) payload.handle = tag;

  try {
    const response = await fetch(LINKS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Api-Key": key,
      },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => null)) as unknown;
    if (!response.ok) {
      console.error("Infinite Pay /links", response.status, body);
      return {
        success: false,
        error:
          "Não foi possível abrir o checkout da Infinite Pay. Confira a API Key e se o checkout integrado está habilitado.",
      };
    }
    const parsed = extractCheckoutUrl(body);
    if (!parsed) {
      console.error("Infinite Pay /links sem URL", body);
      return {
        success: false,
        error: "A Infinite Pay não devolveu o link de pagamento.",
      };
    }
    return { success: true, result: parsed };
  } catch (error) {
    console.error("Infinite Pay /links", error);
    return {
      success: false,
      error: "Falha de conexão com a Infinite Pay. Tente de novo em instantes.",
    };
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function truthyPaid(value: unknown) {
  return (
    value === true ||
    value === "true" ||
    value === "paid" ||
    value === "settled"
  );
}

export function parsePaymentCheck(body: unknown): InfinitePayPaymentCheck {
  const root = asRecord(body);
  if (!root) return { success: false, paid: false };
  const data = asRecord(root.data) ?? root;
  const paid =
    truthyPaid(data.paid) ||
    truthyPaid(data.status) ||
    truthyPaid(data.payment_status);
  const amount = data.amount;
  const paidAmount = data.paid_amount;
  const installments = data.installments;
  const capture = data.capture_method;
  return {
    success: data.success === true || paid,
    paid,
    amount: typeof amount === "number" ? amount : undefined,
    paid_amount: typeof paidAmount === "number" ? paidAmount : undefined,
    installments: typeof installments === "number" ? installments : undefined,
    capture_method: typeof capture === "string" ? capture : undefined,
  };
}

export async function checkInfinitePayPayment(input: {
  orderNsu: string;
  transactionNsu?: string | null;
  slug?: string | null;
}): Promise<InfinitePayPaymentCheck> {
  const key = apiKey();
  const payload: Record<string, unknown> = {
    order_nsu: input.orderNsu,
  };
  const tag = handle();
  if (tag) payload.handle = tag;
  if (input.transactionNsu) payload.transaction_nsu = input.transactionNsu;
  if (input.slug) payload.slug = input.slug;

  try {
    const response = await fetch(PAYMENT_CHECK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(key ? { "X-Api-Key": key } : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const body = (await response.json().catch(() => null)) as unknown;
    return parsePaymentCheck(body);
  } catch (error) {
    console.error("Infinite Pay /payment_check", error);
    return { success: false, paid: false };
  }
}
