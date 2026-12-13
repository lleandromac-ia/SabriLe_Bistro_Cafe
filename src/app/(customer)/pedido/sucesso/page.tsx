import { io } from "next/cache";
import { Suspense } from "react";
import { confirmInfinitePayReturnAction } from "@/app/actions/infinitepay";
import { OrderSuccessView } from "@/components/checkout/order-success";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Seu pedido",
};

function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function OrderSuccessContent({
  searchParams,
}: {
  searchParams: PageProps<"/pedido/sucesso">["searchParams"];
}) {
  await io();
  const params = await searchParams;
  const orderNsu = firstParam(params.order_nsu);
  const slug = firstParam(params.slug) || firstParam(params.invoice_slug);
  const transactionNsu = firstParam(params.transaction_nsu);
  const captureMethod = firstParam(params.capture_method);
  const receiptUrl = firstParam(params.receipt_url);
  const confirmed = orderNsu
    ? await confirmInfinitePayReturnAction({
        orderNsu,
        transactionNsu,
        slug,
        captureMethod,
        receiptUrl,
      })
    : null;

  return (
    <OrderSuccessView
      orderNsu={orderNsu || null}
      transactionNsu={transactionNsu || null}
      slug={slug || null}
      captureMethod={captureMethod || null}
      paidOrder={confirmed?.order ?? null}
      paymentConfirmed={confirmed?.paid ?? false}
      receiptUrl={receiptUrl || null}
    />
  );
}

export default function OrderSuccessPage({
  searchParams,
}: PageProps<"/pedido/sucesso">) {
  return (
    <main className="pb-app mx-auto max-w-2xl px-4 py-8 md:py-10">
      <section className="customer-menu-panel rounded-[2rem] p-2 md:p-4">
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <OrderSuccessContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
