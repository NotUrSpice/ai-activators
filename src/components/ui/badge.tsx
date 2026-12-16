import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 border border-[#11110F]/45 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider",
  {
    variants: {
      variant: {
        default: "bg-[#E6DCC5] text-[#11110F]",
        beige: "bg-[#E6DCC5] text-[#11110F]",
        orange: "border-[#11110F] bg-[#FF5722] text-[#11110F]",
        orangeTint: "bg-[#F0B7A4]/55 text-[#11110F]",
        blue: "border-[#11110F] bg-[#2457FF] text-[#F3EEDF]",
        blueTint: "bg-[#B8C9D9]/70 text-[#11110F]",
        acid: "border-[#11110F] bg-[#E6C96C] text-[#11110F]",
        sage: "bg-[#D8E0D2] text-[#11110F]",
        mist: "bg-[#B8C9D9] text-[#11110F]",
        lavender: "bg-[#D9C6E5] text-[#11110F]",
        clay: "bg-[#F0B7A4] text-[#11110F]",
        ochre: "bg-[#E6C96C] text-[#11110F]",
        techgreen: "bg-[#A9C6B0] text-[#11110F]",
        concrete: "bg-[#D7D4CC] text-[#11110F]",
        dark: "border-[#11110F] bg-[#090A09] text-[#F3EEDF]",
        graphite: "border-[#F3EEDF]/30 bg-[#202321] text-[#F3EEDF]",
        navy: "border-[#B8C9D9]/40 bg-[#303D5B] text-[#F3EEDF]",
        success: "bg-[#A9C6B0] text-[#11110F]",
        warning: "bg-[#E6C96C] text-[#11110F]",
        danger: "bg-[#F0B7A4] text-[#7A1C12]",
        outline: "bg-[#FAF7EE] text-[#11110F]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
