import { cn } from "@/utils/cn";

export function Progress({
  value,
  tone = "orange",
  className,
}: {
  value: number;
  tone?: "orange" | "blue" | "green";
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "h-3 w-full overflow-hidden border border-[#11110F] bg-[#E6DCC5]",
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full transition-all duration-300",
          tone === "blue"
            ? "bg-[#2457FF]"
            : tone === "green"
            ? "bg-[#A9C6B0]"
            : "bg-[#FF5722]"
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
