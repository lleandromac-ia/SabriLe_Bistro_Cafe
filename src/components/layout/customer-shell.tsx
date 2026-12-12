import type { ReactNode } from "react";

/** Fundo imersivo da área do cliente (fora do branco “genérico”). */
export function CustomerShell({ children }: { children: ReactNode }) {
  return (
    <div className="customer-experience relative min-h-screen overflow-x-hidden">
      <div className="customer-experience-orb customer-experience-orb--red" aria-hidden />
      <div className="customer-experience-orb customer-experience-orb--gold" aria-hidden />
      <div className="customer-experience-orb customer-experience-orb--brown" aria-hidden />
      <div className="customer-experience-noise" aria-hidden />
      <div className="relative z-10">{children}</div>
    </div>
  );
}