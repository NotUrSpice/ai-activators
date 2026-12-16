import { cn } from "@/utils/cn";

export function SectionHeader({
  index,
  label,
  title,
  kicker,
  accent = "orange",
  dark = false,
  className,
}: {
  index: string;
  label: string;
  title: string;
  kicker?: string;
  accent?: "orange" | "blue" | "sage" | "ochre";
  dark?: boolean;
  className?: string;
}) {
  const pillStyle = dark
    ? "border-[#F3EEDF]/30 bg-[#202321] text-[#E6C96C]"
    : accent === "blue"
    ? "border-[#11110F] bg-[#B8C9D9] text-[#11110F]"
    : accent === "sage"
    ? "border-[#11110F] bg-[#D8E0D2] text-[#11110F]"
    : accent === "ochre"
    ? "border-[#11110F] bg-[#E6C96C] text-[#11110F]"
    : "border-[#11110F] bg-[#F0B7A4] text-[#11110F]";

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 md:flex-row md:items-end",
        className
      )}
    >
      <div>
        <div
          className={cn(
            "mb-3 inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest",
            pillStyle
          )}
        >
          <span>/ {index}</span>
          <span>{label}</span>
        </div>
        <h2
          className={cn(
            "font-display text-3xl font-bold uppercase leading-[0.95] tracking-[-0.04em] sm:text-5xl",
            dark ? "text-[#F3EEDF]" : "text-[#11110F]"
          )}
        >
          {title}
        </h2>
      </div>
      {kicker && (
        <p
          className={cn(
            "max-w-md text-sm font-medium leading-relaxed sm:text-base",
            dark ? "text-[#F3EEDF]/75" : "text-[#585850]"
          )}
        >
          {kicker}
        </p>
      )}
    </div>
  );
}
