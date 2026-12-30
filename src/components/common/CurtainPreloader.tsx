import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";

const PRELOADER_SESSION_KEY = "ai_activators_intro_seen_v1";

/**
 * 6-column Signal Orange curtain reveal inspired by shravanpandala.dev,
 * featuring the AI Activators "Ai" logo centered before parting cleanly.
 * Also supports on-demand replay via the `ai-activators:replay-intro` event.
 */
export function CurtainPreloader() {
  const [visible, setVisible] = useState(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      return !window.sessionStorage.getItem(PRELOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [parting, setParting] = useState(false);

  useEffect(() => {
    const onReplay = () => {
      setParting(false);
      setVisible(true);
    };
    window.addEventListener("ai-activators:replay-intro", onReplay);
    return () => window.removeEventListener("ai-activators:replay-intro", onReplay);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const partTimer = window.setTimeout(() => setParting(true), 650);
    const doneTimer = window.setTimeout(() => {
      setVisible(false);
      setParting(false);
      try {
        window.sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
      } catch {
        // ignore storage restrictions
      }
    }, 1350);

    return () => {
      window.clearTimeout(partTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[100] flex overflow-hidden"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4, 5].map((col) => (
        <div
          key={col}
          className="h-full flex-1 border-r border-[#0B0B09]/35 bg-[#FF5A1F] last:border-r-0"
          style={{
            transform: parting ? "translateY(-102%)" : "translateY(0%)",
            transition: `transform 580ms cubic-bezier(0.76, 0, 0.24, 1) ${col * 55}ms`,
          }}
        />
      ))}

      <div
        className={cn(
          "absolute inset-0 flex flex-col items-center justify-center p-4 transition-all duration-300",
          parting ? "scale-95 opacity-0" : "scale-100 opacity-100"
        )}
      >
        <div className="flex flex-col items-center justify-center border-2 border-[#0B0B09] bg-[#F7F7F7] px-8 py-6 text-center shadow-[6px_6px_0px_#0B0B09]">
          <img
            src="/ai-activators-logo.jpg"
            alt="AI Activators"
            className="mx-auto block h-24 w-auto object-contain sm:h-28"
          />
          <div className="mt-3 text-center font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B0B09]">
            AI ACTIVATORS · CET
          </div>
        </div>
      </div>
    </div>
  );
}
