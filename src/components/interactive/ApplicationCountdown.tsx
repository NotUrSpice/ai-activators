import { useEffect, useState } from "react";
import Counter from "@/components/interactive/Counter";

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

export function ApplicationCountdown() {
  const [time, setTime] = useState<TimeRemaining>(() => getRemainingTime());
  const [digitSize, setDigitSize] = useState<number>(() =>
    typeof window !== "undefined" && window.innerWidth < 640 ? 34 : 46
  );

  useEffect(() => {
    const syncFontSize = () => {
      setDigitSize(window.innerWidth < 640 ? 34 : 46);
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

  return (
    <div
      aria-label="Live countdown to 15 January 2027 6:00 PM IST"
      className="mt-8 border border-[#F7F2E8]/20 bg-[#0F1012]/80 p-4 backdrop-blur-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F7F2E8]/15 pb-2.5 font-mono text-[10px] font-bold uppercase tracking-widest">
        <span className="inline-flex items-center gap-2 text-[#FF5A1F]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5A1F]" />
          {time.expired
            ? "Screening Dispatch Live"
            : "Screening Briefings Dispatch"}
        </span>
        <span className="text-[#F7F2E8]/65">15 Jan 2027 · 6:00 PM IST</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center justify-center border border-[#F7F2E8]/15 bg-[#16171A] py-2.5 text-[#F7F2E8]"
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
              className="font-display text-[#F7F2E8]"
            />
            <span className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF5A1F]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
