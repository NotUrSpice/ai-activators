import { AiLogoSvg } from "@/components/common/AiActivatorsLogo";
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
          "grid h-10 w-11 shrink-0 place-items-center border-2 border-[#0B0B09] bg-[#F5F0C8] px-1 shadow-[3px_3px_0px_#0B0B09]",
          dark && "border-[#F7F2E8] shadow-[3px_3px_0px_#FF5A1F]"
        )}
        aria-hidden="true"
      >
        <AiLogoSvg className="h-6 w-auto" color="#C93524" />
      </div>
      <div className="leading-none">
        <div
          className={cn(
            "font-display text-lg font-bold uppercase tracking-tight",
            dark ? "text-[#F7F2E8]" : "text-[#0B0B09]"
          )}
        >
          AI Activators
        </div>
        {!compact && (
          <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest">
            <span className="text-[#FF5A1F]">NeuraCET</span>
            <span className={dark ? "text-[#F7F2E8]/45" : "text-[#0B0B09]/45"}>×</span>
            <span className={dark ? "text-[#B8C9D9]" : "text-[#2457FF]"}>CGPU SW · CET</span>
          </div>
        )}
      </div>
    </div>
  );
}
