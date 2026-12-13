import { NextResponse } from "next/server";
import { checkInfinitePayPayment } from "@/lib/infinitepay/client";
import { applyInfinitePayResult } from "@/lib/infinitepay/apply-payment";

export const dynamic = "force-dynamic";

function firstString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  return null;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const orderNsu = firstString(body.order_nsu);
  if (!orderNsu) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const slug =
    firstString(body.invoice_slug) ?? firstString(body.slug);
  const transactionNsu = firstString(body.transaction_nsu);
  const event =
    firstString(body.event) ??
    firstString(body.type) ??
    (body.paid === true ? "paid" : null);

  const check = await checkInfinitePayPayment({
    orderNsu,
    transactionNsu,
    slug,
  });

  const paid = check.paid || event === "paid";

  const result = await applyInfinitePayResult(
    {
      orderNsu,
      invoiceSlug: slug,
      transactionNsu,
      captureMethod:
        firstString(body.capture_method) ?? check.capture_method,
      receiptUrl: firstString(body.receipt_url),
      event: paid ? "paid" : event,
    },
    paid,
  );

  if (!result.found) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  return NextResponse.json({ ok: true });
}
