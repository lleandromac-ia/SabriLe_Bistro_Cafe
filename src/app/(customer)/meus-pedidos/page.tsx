import { MyOrdersList } from "@/components/orders/my-orders-list";

export const metadata = {
  title: "Meus pedidos",
};

export default function MyOrdersPage() {
  return (
    <main className="pb-app mx-auto max-w-3xl px-4 py-8">
      <section className="customer-menu-panel rounded-[2rem] p-5 md:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
          Acompanhe
        </p>
        <h1 className="mb-2 text-2xl font-bold text-brand-deep md:text-3xl">
          Meus pedidos
        </h1>
        <p className="mb-6 text-sm text-neutral-600">
          Cada pedido tem um código com #. O status atualiza em tempo real:
          recebido, em preparo, saiu para entrega e entregue.
        </p>
        <MyOrdersList />
      </section>
    </main>
  );
}