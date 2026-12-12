import Link from "next/link";
import { BrandMark } from "@/components/layout/brand-mark";
import { SITE } from "@/lib/site";

export function CustomerFooter() {
  return (
    <footer className="mt-auto hidden bg-[#7a2e14] text-[#f7efe6] md:block">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-3 md:gap-8">
        <div>
          <BrandMark variant="dark" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            {SITE.blurb}
          </p>
          <p className="mt-4 text-sm font-medium text-brand-accent">
            {SITE.motto}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
            Visite-nos
          </p>
          <p className="mt-3 text-sm text-white/85">
            📍 {SITE.address}
          </p>
          <p className="mt-2 text-sm text-white/85">🕒 {SITE.hours}</p>
          <a
            href={SITE.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm text-brand-accent underline-offset-2 hover:underline"
          >
            Ver no mapa
          </a>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
            Contato
          </p>
          <p className="mt-3 text-sm text-white/85">
            📞{" "}
            <a href={SITE.phoneHref} className="hover:text-white">
              {SITE.phone}
            </a>
          </p>
          <p className="mt-2 text-sm text-white/85">
            ✉️{" "}
            <a href={`mailto:${SITE.email}`} className="hover:text-white">
              {SITE.email}
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-3 text-xs text-white/60">
          <span>
            © 2026 {SITE.name} — Café & Bistrô
          </span>
          <Link
            href="/admin"
            className="text-white/70 underline-offset-2 hover:text-white hover:underline"
          >
            Área administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
}