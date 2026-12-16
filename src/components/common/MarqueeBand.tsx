import { cn } from "@/utils/cn";

export function MarqueeBand({
  items,
  tone = "orange",
  className,
}: {
  items: string[];
  tone?: "orange" | "blue" | "beige" | "dark";
  className?: string;
}) {
  const text = `${items.join("  ·  ")}  ·  `;
  const toneClasses =
    tone === "orange"
      ? "bg-[#FF5722] text-[#11110F] border-[#11110F]"
      : tone === "blue"
      ? "bg-[#2457FF] text-[#F3EEDF] border-[#11110F]"
      : tone === "dark"
      ? "bg-[#090A09] text-[#F3EEDF] border-[#11110F]"
      : "bg-[#E6DCC5] text-[#11110F] border-[#11110F]";

  return (
    <div
      className={cn(
        "w-full overflow-hidden border-y-2 py-2.5 font-mono text-xs font-extrabold uppercase tracking-[0.14em]",
        toneClasses,
        className
      )}
      aria-hidden="true"
    >
      <div className="animate-marquee">
        <span className="whitespace-nowrap pr-2">{text}</span>
        <span className="whitespace-nowrap pr-2">{text}</span>
        <span className="whitespace-nowrap pr-2">{text}</span>
        <span className="whitespace-nowrap pr-2">{text}</span>
      </div>
    </div>
  );
}
