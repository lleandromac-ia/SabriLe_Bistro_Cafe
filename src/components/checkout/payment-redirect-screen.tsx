"use client";

import { useEffect } from "react";

export function PaymentRedirectScreen({ checkoutUrl }: { checkoutUrl: string }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.assign(checkoutUrl);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [checkoutUrl]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#3b1f14]/70 px-6 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand/10">
          <span className="h-12 w-12 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-warm">
          Infinite Pay
        </p>
        <h2 className="mt-2 text-xl font-bold text-brand-deep">
          Preparando o pagamento
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Você vai para o checkout da Infinite Pay com os itens do seu pedido.
        </p>
      </div>
    </div>
  );
}
