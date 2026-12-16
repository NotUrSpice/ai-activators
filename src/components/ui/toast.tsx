import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/cn";

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const variant = toast.variant ?? "info";
        const Icon =
          variant === "success"
            ? CheckCircle2
            : variant === "error"
            ? XCircle
            : variant === "warning"
            ? AlertTriangle
            : Info;

        const accentBar =
          variant === "success"
            ? "bg-[#A9C6B0]"
            : variant === "error"
            ? "bg-[#C93B2B]"
            : variant === "warning"
            ? "bg-[#FF5722]"
            : "bg-[#2457FF]";

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 border-2 border-[#11110F] bg-[#FAF7EE] p-3.5 shadow-[4px_4px_0px_#11110F]"
          >
            <div className={cn("mt-0.5 w-1.5 self-stretch border border-[#11110F]/40", accentBar)} />
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#11110F]" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#11110F]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-1 text-xs leading-relaxed text-[#585850]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#585850] hover:text-[#11110F]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
