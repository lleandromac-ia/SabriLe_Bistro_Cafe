import { CustomerHeader } from "@/components/layout/customer-header";
import { OrderSuccessView } from "@/components/checkout/order-success";

export const metadata = {
  title: "Pedido confirmado — SabriLe Bistro Café",
};

export default function OrderSuccessPage() {
  return (
    <>
      <CustomerHeader />
      <main className="mx-auto max-w-2xl px-4 py-8 md:py-10">
        <section className="customer-menu-panel rounded-[2rem] p-2 md:p-4">
          <OrderSuccessView />
        </section>
      </main>
    </>
  );
}