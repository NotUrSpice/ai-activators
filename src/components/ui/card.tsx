import * as React from "react";
import { cn } from "@/utils/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  shadow?: "brutal" | "subtle" | "orange" | "blue" | "none";
  borderWeight?: "thick" | "thin";
  tone?:
    | "surface"
    | "cream"
    | "beige"
    | "sage"
    | "mist"
    | "lavender"
    | "clay"
    | "ochre"
    | "techgreen"
    | "concrete"
    | "carbon"
    | "graphite";
}

const TONE_MAP: Record<NonNullable<CardProps["tone"]>, string> = {
  surface: "bg-[#FAF7EE] text-[#11110F]",
  cream: "bg-[#F3EEDF] text-[#11110F]",
  beige: "bg-[#E6DCC5] text-[#11110F]",
  sage: "bg-[#D8E0D2] text-[#11110F]",
  mist: "bg-[#B8C9D9] text-[#11110F]",
  lavender: "bg-[#D9C6E5] text-[#11110F]",
  clay: "bg-[#F0B7A4] text-[#11110F]",
  ochre: "bg-[#E6C96C] text-[#11110F]",
  techgreen: "bg-[#A9C6B0] text-[#11110F]",
  concrete: "bg-[#D7D4CC] text-[#11110F]",
  carbon: "bg-[#090A09] text-[#F3EEDF]",
  graphite: "bg-[#202321] text-[#F3EEDF]",
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      shadow = "subtle",
      borderWeight = "thin",
      tone = "surface",
      ...props
    },
    ref
  ) => {
    const shadowClass =
      shadow === "orange"
        ? "shadow-[5px_5px_0px_#FF5722]"
        : shadow === "blue"
        ? "shadow-[5px_5px_0px_#2457FF]"
        : shadow === "brutal"
        ? "shadow-[5px_5px_0px_#11110F]"
        : shadow === "subtle"
        ? "shadow-[2px_2px_0px_rgba(17,17,15,0.18)]"
        : "shadow-none";

    const borderClass =
      borderWeight === "thick"
        ? "border-2 border-[#11110F]"
        : "border border-[#11110F]/35";

    return (
      <div
        ref={ref}
        className={cn(borderClass, TONE_MAP[tone], shadowClass, className)}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 p-5", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("font-display text-xl font-bold tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-[#585850]", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[#11110F]/25 px-5 py-3.5",
        className
      )}
      {...props}
    />
  );
}
