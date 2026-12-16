import { cn } from "@/utils/cn";

export function BrandLockup({
  dark = false,
  compact = false,
  className,
}: {
  dark?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        className={cn(
          "grid h-10 w-10 shrink-0 place-items-center border-2 border-[#11110F] bg-[#FF5722] shadow-[3px_3px_0px_#11110F]",
          dark && "border-[#F3EEDF] shadow-[3px_3px_0px_#2457FF]"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="h-5 w-5" fill="none">
          <path
            d="M7 27V11L15 21L21 11L29 27"
            stroke="#11110F"
            strokeWidth="3"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <circle cx="18" cy="8" r="2.5" fill="#F3EEDF" stroke="#11110F" strokeWidth="1.5" />
          <circle cx="7" cy="27" r="2.2" fill="#11110F" />
          <circle cx="29" cy="27" r="2.2" fill="#11110F" />
        </svg>
      </div>
      <div className="leading-none">
        <div
          className={cn(
            "font-display text-lg font-bold uppercase tracking-tight",
            dark ? "text-[#F3EEDF]" : "text-[#11110F]"
          )}
        >
          AI Activators
        </div>
        {!compact && (
          <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest">
            <span className="text-[#FF5722]">NeuraCET</span>
            <span className={dark ? "text-[#F3EEDF]/45" : "text-[#11110F]/45"}>×</span>
            <span className={dark ? "text-[#B8C9D9]" : "text-[#2457FF]"}>CGPU SW · CET</span>
          </div>
        )}
      </div>
    </div>
  );
}
