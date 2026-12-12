import { io } from "next/cache";
import { Suspense } from "react";
import { OrdersAdminPanel } from "@/components/admin/orders-admin-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrdersForAdmin } from "@/lib/data/orders";

export const metadata = {
  title: "Pedidos — Admin SabriLe",
};

async function PedidosContent() {
  await io();
  const orders = await getOrdersForAdmin();
  return <OrdersAdminPanel orders={orders} />;
}

export default function AdminOrdersPage() {
  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold">Pedidos recebidos</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PedidosContent />
      </Suspense>
    </section>
  );
}