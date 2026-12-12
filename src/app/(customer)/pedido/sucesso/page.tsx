import { OrderSuccessView } from "@/components/checkout/order-success";

export const metadata = {
  title: "Pedido confirmado — SabriLe Bistro Café",
};

export default function OrderSuccessPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 pb-28 md:py-10 lg:pb-12">
      <section className="customer-menu-panel rounded-[2rem] p-2 md:p-4">
        <OrderSuccessView />
      </section>
    </main>
  );
}