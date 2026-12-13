import { Suspense } from "react";
import { OrderSuccessView } from "@/components/checkout/order-success";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Seu pedido",
};

export default function OrderSuccessPage() {
  return (
    <main className="pb-app mx-auto max-w-2xl px-4 py-8 md:py-10">
      <section className="customer-menu-panel rounded-[2rem] p-2 md:p-4">
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <OrderSuccessView />
        </Suspense>
      </section>
    </main>
  );
}
