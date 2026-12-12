import Image from "next/image";
import Link from "next/link";

export function CustomerHeader() {
  return (
    <header className="customer-glass-header sticky top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-full ring-2 ring-brand-accent/70 shadow-[0_0_20px_rgba(206,145,72,0.45)]">
            <Image
              src="/branding/sabrile-layout.jpg"
              alt="SabriLe Bistro Café"
              fill
              className="object-cover"
              sizes="48px"
              priority
            />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-white">
              SabriLe Bistro Café
            </p>
            <p className="text-xs text-white/60">Delivery com sabor de bistrô</p>
          </div>
        </Link>
        <span className="hidden rounded-full border border-brand-accent/40 bg-brand-accent/15 px-3 py-1 text-xs font-semibold text-brand-accent sm:inline">
          Aberto agora
        </span>
      </div>
      <div className="h-1 bg-gradient-to-r from-brand via-brand-accent to-brand-warm" />
    </header>
  );
}