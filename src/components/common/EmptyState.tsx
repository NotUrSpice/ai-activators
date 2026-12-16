import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#0B0B09] bg-[#FFFCF5] px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center border-2 border-[#0B0B09] bg-[#E6E0D0]">
        <Inbox className="h-6 w-6 text-[#0B0B09]" />
      </div>
      <h3 className="font-display text-lg font-bold uppercase text-[#0B0B09]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#5A5A52]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
