import Image from "next/image";
import Link from "next/link";

export function CustomerHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-brand-accent/30">
            <Image
              src="/branding/sabrile-layout.jpg"
              alt="SabriLe Bistro Café"
              fill
              className="object-cover"
              sizes="44px"
              priority
            />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-neutral-900">
              SabriLe Bistro Café
            </p>
            <p className="text-xs text-neutral-500">Peça online com praticidade</p>
          </div>
        </Link>
      </div>
      <div className="h-1 bg-gradient-to-r from-brand via-brand-accent to-brand-warm" />
    </header>
  );
}