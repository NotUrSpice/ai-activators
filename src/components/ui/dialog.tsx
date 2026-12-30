import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-[#090A09]/80 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={cn(
          "relative flex max-h-[86dvh] w-full flex-col overflow-hidden border-2 border-[#11110F] bg-[#FAF7EE] shadow-[6px_6px_0px_#11110F]",
          maxWidthClass
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-start justify-between gap-3 border-b-2 border-[#11110F] bg-[#E6DCC5] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            {subtitle && (
              <div className="mb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#2457FF]">
                {subtitle}
              </div>
            )}
            <h2 className="font-display text-lg font-bold uppercase tracking-tight text-[#11110F] sm:text-xl">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            data-cursor-label="Close"
            className="cursor-target flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#11110F] bg-[#FAF7EE] text-[#11110F] shadow-[2px_2px_0px_#11110F] transition-colors hover:bg-[#FF5722]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {children}
        </div>

        <div className="shrink-0 flex justify-end border-t-2 border-[#11110F] bg-[#E6DCC5] px-4 py-2.5 sm:hidden">
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-[#11110F] bg-[#11110F] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#FAF7EE] active:translate-y-0.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
