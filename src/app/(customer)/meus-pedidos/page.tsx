import { MyOrdersList } from "@/components/orders/my-orders-list";

export const metadata = {
  title: "Meus pedidos — SabriLê Café & Bistrô",
};

export default function MyOrdersPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-28 lg:pb-12">
      <section className="customer-menu-panel rounded-[2rem] p-5 md:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
          Acompanhe
        </p>
        <h1 className="mb-2 text-2xl font-bold text-brand-deep md:text-3xl">
          Meus pedidos
        </h1>
        <p className="mb-6 text-sm text-neutral-600">
          Status de cada pedido feito neste aparelho: novo, em preparo, saiu
          para entrega, entregue ou cancelado.
        </p>
        <MyOrdersList />
      </section>
    </main>
  );
}