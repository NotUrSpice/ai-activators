import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

/**
 * Custom trailing cursor for pointer-fine desktop viewports that morphs into
 * contextual pill labels ("ACTIVATE", "OPEN", "DRAG", "INSPECT") via [data-cursor].
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    setEnabled(true);
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let rafId = 0;

    const loop = () => {
      pos.x += (pos.tx - pos.x) * 0.24;
      pos.y += (pos.ty - pos.y) * 0.24;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const customLabelEl = target?.closest("[data-cursor]") as HTMLElement | null;
      if (customLabelEl) {
        setLabel(customLabelEl.dataset.cursor ?? null);
        setHovered(true);
        return;
      }

      const interactiveEl = target?.closest("a, button, summary, [role='button']");
      setLabel(null);
      setHovered(Boolean(interactiveEl));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed left-0 top-0 z-[9999] flex items-center justify-center rounded-full border border-[#0B0B09] font-mono text-[10px] font-extrabold uppercase tracking-wider transition-[width,height,background-color,opacity] duration-150",
        !visible && "opacity-0",
        label
          ? "h-8 w-auto bg-[#FF5A1F] px-3 text-[#0B0B09] shadow-[2px_2px_0px_#0B0B09]"
          : hovered
          ? "h-8 w-8 bg-[#FF5A1F]/25 border-[#FF5A1F]"
          : "h-3.5 w-3.5 bg-[#0B0B09] border-[#F3EFE2]"
      )}
    >
      {label}
    </div>
  );
}
