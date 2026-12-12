import { CartProvider } from "@/context/cart-context";
import { CartPanel } from "@/components/cart/cart-panel";
import { CustomerFooter } from "@/components/layout/customer-footer";
import { CustomerHeader } from "@/components/layout/customer-header";
import { CustomerShell } from "@/components/layout/customer-shell";
import { CustomerTabBar } from "@/components/layout/customer-tab-bar";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerShell>
      <CartProvider>
        <div className="flex min-h-dvh flex-col">
          <CustomerHeader />
          <div className="flex-1">{children}</div>
          <CustomerFooter />
          <CustomerTabBar />
          <CartPanel />
        </div>
      </CartProvider>
    </CustomerShell>
  );
}