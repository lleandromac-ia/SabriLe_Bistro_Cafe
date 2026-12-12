import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata = {
  title: "Finalizar pedido — SabriLe Bistro Café",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:py-8 lg:pb-12">
      <section className="customer-menu-panel rounded-[2rem] p-5 md:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
          Quase lá
        </p>
        <h1 className="mb-6 text-2xl font-bold text-brand-deep md:text-3xl">
          Finalizar pedido
        </h1>
        <CheckoutForm />
      </section>
    </main>
  );
}