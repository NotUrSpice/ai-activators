import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

export function TagRow({
  tags,
  maxVisible = 3,
  className,
}: {
  tags: string[];
  maxVisible?: number;
  className?: string;
}) {
  const visible = tags.slice(0, maxVisible);
  const overflow = tags.length - visible.length;

  return (
    <div className={cn("flex flex-nowrap items-center gap-1.5 overflow-hidden", className)}>
      {visible.map((tag) => (
        <Badge
          key={tag}
          variant="outline"
          className="max-w-[125px] shrink-0 truncate text-[10px]"
          title={tag}
        >
          {tag}
        </Badge>
      ))}
      {overflow > 0 && (
        <Badge variant="default" className="shrink-0 text-[10px]">
          +{overflow}
        </Badge>
      )}
    </div>
  );
}
