import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

export interface BubbleMenuItem {
  label: string;
  href: string;
  ariaLabel?: string;
  rotation?: number;
  hoverStyles?: {
    bgColor: string;
    textColor: string;
  };
}

export interface BubbleMenuProps {
  logo?: React.ReactNode;
  items: BubbleMenuItem[];
  menuAriaLabel?: string;
  menuBg?: string;
  menuContentColor?: string;
  useFixedPosition?: boolean;
  animationEase?: string;
  animationDuration?: number;
  staggerDelay?: number;
  onSelectItem?: (item: BubbleMenuItem, index: number) => void;
  className?: string;
}

export default function BubbleMenu({
  logo,
  items,
  menuAriaLabel = "Toggle navigation",
  menuBg = "#F3EFE2",
  menuContentColor = "#0B0B09",
  useFixedPosition = false,
  animationEase = "back.out(1.5)",
  animationDuration = 0.65,
  staggerDelay = 0.08,
  onSelectItem,
  className,
}: BubbleMenuProps) {
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [settling, setSettling] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      setEntered(false);
      setSettling(false);
      return;
    }
    setSettling(true);
    const rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setEntered(true));
    });
    const totalMs = (items.length * Math.min(0.22, staggerDelay) + animationDuration) * 1000;
    const settleTimer = window.setTimeout(() => setSettling(false), totalMs);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, items.length, staggerDelay, animationDuration]);

  const easingCss = animationEase.includes("back.out")
    ? "cubic-bezier(0.34, 1.56, 0.64, 1)"
    : "cubic-bezier(0.22, 1, 0.36, 1)";

  const handleItemClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: BubbleMenuItem,
    idx: number
  ) => {
    if (onSelectItem) {
      e.preventDefault();
      setOpen(false);
      onSelectItem(item, idx);
      return;
    }
    if (item.href.startsWith("#")) {
      e.preventDefault();
      setOpen(false);
      const id = item.href.slice(1);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      setOpen(false);
    }
  };

  return (
    <div
      className={cn(
        useFixedPosition
          ? "fixed left-4 top-4 z-50 sm:left-6 sm:top-5"
          : "relative z-50",
        className
      )}
    >
      {/* Compact Trigger Row */}
      <div className="flex items-center gap-2.5">
        {logo && (
          <div
            className="inline-flex h-10 items-center rounded-full border-2 border-[#0B0B09] px-4 shadow-[3px_3px_0px_#FF5A1F]"
            style={{ backgroundColor: menuBg, color: menuContentColor }}
          >
            {logo}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={menuAriaLabel}
          data-cursor-label={open ? "Close" : "Menu"}
          className="cursor-target relative inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0B0B09] shadow-[3px_3px_0px_#FF5A1F] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
          style={{ backgroundColor: menuBg, color: menuContentColor }}
        >
          <span className="sr-only">{menuAriaLabel}</span>
          <span
            aria-hidden="true"
            className={cn(
              "absolute h-[2px] w-4 rounded-full transition-all duration-200",
              open ? "rotate-45 translate-y-0" : "-translate-y-1"
            )}
            style={{ backgroundColor: menuContentColor }}
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute h-[2px] w-4 rounded-full transition-all duration-200",
              open ? "-rotate-45 translate-y-0" : "translate-y-1"
            )}
            style={{ backgroundColor: menuContentColor }}
          />
        </button>
      </div>

      {/* Full-Viewport Atmospheric Bubble Overlay rendered via Portal directly on document.body */}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Main navigation"
            className="fixed inset-0 z-[9990] flex flex-col justify-between overflow-y-auto bg-[#090A09]/95 p-5 text-[#F7F2E8] backdrop-blur-md sm:p-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 18% 20%, rgba(255, 90, 31, 0.16), transparent 42%), radial-gradient(circle at 82% 78%, rgba(36, 87, 255, 0.16), transparent 46%)",
            }}
            onClick={() => setOpen(false)}
          >
            {/* Overlay Header Bar */}
            <div
              className="mx-auto flex w-full max-w-6xl items-center justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FF5A1F]">
                <span className="h-2 w-2 bg-[#FF5A1F]" />
                <span>AI Activators · Section Directory</span>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                data-cursor-label="Close"
                className="cursor-target relative inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0B09] shadow-[3px_3px_0px_#FF5A1F] transition-transform hover:scale-105"
                style={{ backgroundColor: menuBg, color: menuContentColor }}
              >
                <span
                  aria-hidden="true"
                  className="absolute h-[2px] w-4 rotate-45 rounded-full"
                  style={{ backgroundColor: menuContentColor }}
                />
                <span
                  aria-hidden="true"
                  className="absolute h-[2px] w-4 -rotate-45 rounded-full"
                  style={{ backgroundColor: menuContentColor }}
                />
              </button>
            </div>

            {/* Center Staggered Bubbles */}
            <nav
              aria-label="Sections"
              className="mx-auto my-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-4 py-10 sm:gap-6"
              onClick={(e) => e.stopPropagation()}
            >
              {items.map((item, idx) => {
                const isHovered = hoveredIdx === idx;
                const bg = isHovered && item.hoverStyles ? item.hoverStyles.bgColor : menuBg;
                const fg =
                  isHovered && item.hoverStyles ? item.hoverStyles.textColor : menuContentColor;
                const rot = isHovered ? 0 : item.rotation ?? 0;

                return (
                  <a
                    key={`${item.label}-${idx}`}
                    href={item.href}
                    aria-label={item.ariaLabel ?? item.label}
                    data-cursor-label="Go"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={(e) => handleItemClick(e, item, idx)}
                    className="cursor-target inline-flex min-h-[68px] items-center justify-center rounded-full border-2 border-[#0B0B09] px-8 py-4 font-display text-2xl font-extrabold lowercase tracking-tight shadow-[6px_6px_0px_#0B0B09] transition-colors sm:min-h-[92px] sm:px-12 sm:py-5 sm:text-4xl lg:text-5xl"
                    style={{
                      backgroundColor: bg,
                      color: fg,
                      transform: entered
                        ? `scale(${isHovered ? 1.06 : 1}) rotate(${rot}deg)`
                        : "scale(0.55) rotate(0deg)",
                      opacity: entered ? 1 : 0,
                      transition: `transform ${animationDuration}s ${easingCss} ${
                        settling ? idx * Math.min(0.22, staggerDelay) : 0
                      }s, opacity ${Math.min(0.45, animationDuration)}s ease-out ${
                        settling ? idx * Math.min(0.22, staggerDelay) : 0
                      }s, background-color 180ms ease, color 180ms ease`,
                    }}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            {/* Footer Hint */}
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-[#F7F2E8]/15 pt-4 font-mono text-[10px] font-bold uppercase tracking-widest text-[#F7F2E8]/55">
              <span>NeuraCET × CGPU Student Wing · CET</span>
              <span>Click a bubble or press ESC</span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
