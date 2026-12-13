import { io } from "next/cache";
import { confirmInfinitePayReturnAction } from "@/app/actions/infinitepay";
import { OrderSuccessView } from "@/components/checkout/order-success";

export const metadata = {
  title: "Pedido confirmado",
};

function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function OrderSuccessPage({
  searchParams,
}: PageProps<"/pedido/sucesso">) {
  await io();
  const params = await searchParams;
  const orderNsu = firstParam(params.order_nsu);
  const confirmed = orderNsu
    ? await confirmInfinitePayReturnAction({
        orderNsu,
        transactionNsu: firstParam(params.transaction_nsu),
        slug: firstParam(params.slug),
        captureMethod: firstParam(params.capture_method),
        receiptUrl: firstParam(params.receipt_url),
      })
    : null;

  return (
    <main className="pb-app mx-auto max-w-2xl px-4 py-8 md:py-10">
      <section className="customer-menu-panel rounded-[2rem] p-2 md:p-4">
        <OrderSuccessView
          paidOrder={confirmed?.order ?? null}
          paymentConfirmed={confirmed?.paid ?? false}
          receiptUrl={firstParam(params.receipt_url) || null}
        />
      </section>
    </main>
  );
}
