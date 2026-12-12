import { io } from "next/cache";
import { Suspense } from "react";
import { MenuAdminPanel } from "@/components/admin/menu-admin-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllMenuItemsAdmin } from "@/lib/data/menu";

export const metadata = {
  title: "Cardápio — Admin SabriLe",
};

async function CardapioContent() {
  await io();
  const items = await getAllMenuItemsAdmin();
  return <MenuAdminPanel items={items} />;
}

export default function AdminMenuPage() {
  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold">Gerenciar cardápio</h1>
      <Suspense
        fallback={
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        }
      >
        <CardapioContent />
      </Suspense>
    </section>
  );
}