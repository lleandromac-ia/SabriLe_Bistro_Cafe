import Image from "next/image";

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
      <Image
        src="/branding/sabrile-xicara.png"
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 rounded-full object-cover shadow-sm"
      />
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