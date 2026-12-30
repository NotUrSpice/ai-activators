import { useEffect, useState } from "react";
import Counter from "@/components/interactive/Counter";
import { cn } from "@/utils/cn";

// Target: 15 Jan 2027, 6:00 PM IST (+05:30)
const TARGET_TIMESTAMP_MS = new Date("2027-01-15T18:00:00+05:30").getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getRemainingTime(nowMs = Date.now()): TimeRemaining {
  const diff = Math.max(0, TARGET_TIMESTAMP_MS - nowMs);
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds, expired: false };
}

export function ApplicationCountdown({
  variant = "cream",
  className,
}: {
  variant?: "cream" | "dark";
  className?: string;
}) {
  const [time, setTime] = useState<TimeRemaining>(() => getRemainingTime());
  const [digitSize, setDigitSize] = useState<number>(() =>
    typeof window !== "undefined" && window.innerWidth < 640 ? 38 : 64
  );

  useEffect(() => {
    const syncFontSize = () => {
      setDigitSize(window.innerWidth < 640 ? 38 : 64);
    };
    window.addEventListener("resize", syncFontSize);

    const tick = () => setTime(getRemainingTime());
    tick();
    const timer = window.setInterval(tick, 1000);

    return () => {
      window.removeEventListener("resize", syncFontSize);
      window.clearInterval(timer);
    };
  }, []);

  const units = [
    { label: "Days", value: time.days },
    { label: "Hrs", value: time.hours },
    { label: "Min", value: time.minutes },
    { label: "Sec", value: time.seconds },
  ];

  const isCream = variant === "cream";

  return (
    <div
      aria-label="Live countdown to 15 January 2027 6:00 PM IST"
      className={cn(
        "border-2 p-5 sm:p-7",
        isCream
          ? "border-[#0B0B09] bg-[#FBF9F3] text-[#0B0B09] shadow-[8px_8px_0px_#0B0B09]"
          : "border-[#F7F2E8]/20 bg-[#0F1012]/80 text-[#F7F2E8] backdrop-blur-sm",
        className
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-b pb-3 font-mono text-[11px] font-bold uppercase tracking-widest",
          isCream ? "border-[#0B0B09]/15" : "border-[#F7F2E8]/15"
        )}
      >
        <span
          className={cn(
            "inline-flex items-center gap-2",
            isCream ? "text-[#B23C0C]" : "text-[#FF5A1F]"
          )}
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF5A1F]" />
          {time.expired
            ? "Screening Dispatch Live"
            : "Screening Briefings Dispatch"}
        </span>
        <span className={isCream ? "text-[#4A473F]" : "text-[#F7F2E8]/65"}>
          15 Jan 2027 · 6:00 PM IST
        </span>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2.5 sm:gap-4">
        {units.map((unit) => (
          <div
            key={unit.label}
            className={cn(
              "flex flex-col items-center justify-center border py-3.5 sm:py-5",
              isCream
                ? "border-[#0B0B09]/20 bg-[#F3EFE2] text-[#0B0B09]"
                : "border-[#F7F2E8]/15 bg-[#16171A] text-[#F7F2E8]"
            )}
          >
            <Counter
              value={unit.value}
              fontSize={digitSize}
              fontWeight={600}
              direction="auto"
              duration={0.7}
              bounce={0.2}
              stagger={0.03}
              fade={0.3}
              gap={0}
              decimals={0}
              minDigits={2}
              motionBlur
              intro
              tabular
              className={cn(
                "font-display",
                isCream ? "text-[#0B0B09]" : "text-[#F7F2E8]"
              )}
            />
            <span
              className={cn(
                "mt-2 font-mono text-[10px] font-bold uppercase tracking-widest sm:text-[11px]",
                isCream ? "text-[#B23C0C]" : "text-[#FF5A1F]"
              )}
            >
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
