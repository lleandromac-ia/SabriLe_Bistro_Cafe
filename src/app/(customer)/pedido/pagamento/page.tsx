"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PaymentRedirectScreen } from "@/components/checkout/payment-redirect-screen";
import { peekOrderConfirmation } from "@/lib/order/order-confirmation";

export default function PaymentRedirectPage() {
  const router = useRouter();
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const summary = peekOrderConfirmation();
    if (summary?.checkoutUrl) {
      setUrl(summary.checkoutUrl);
      return;
    }
    router.replace("/checkout");
  }, [router]);

  if (!url) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-sm text-neutral-500">Abrindo o pagamento…</p>
      </main>
    );
  }

  return <PaymentRedirectScreen checkoutUrl={url} />;
}
