import { CustomerHeader } from "@/components/layout/customer-header";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata = {
  title: "Finalizar pedido — SabriLe Bistro Café",
};

export default function CheckoutPage() {
  return (
    <>
      <CustomerHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold">Finalizar pedido</h1>
        <CheckoutForm />
      </main>
    </>
  );
}