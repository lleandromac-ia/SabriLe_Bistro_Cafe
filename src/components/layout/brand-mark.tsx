export function BrandMark({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) {
  const title =
    variant === "dark" ? "text-white" : "text-[#6b2c14]";
  const sub =
    variant === "dark" ? "text-brand-accent/90" : "text-brand-accent";

  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-accent to-brand-warm text-lg shadow-sm">
        ☕
      </span>
      <span className="leading-tight">
        <span className={`block text-lg font-extrabold tracking-tight ${title}`}>
          SabriLê
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${sub}`}>
          Café & Bistrô
        </span>
      </span>
    </span>
  );
}