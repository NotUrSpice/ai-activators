import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-2 border-[#11110F] bg-[#FF5722] text-[#11110F] shadow-[4px_4px_0px_#11110F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#E64A19] hover:shadow-[6px_6px_0px_#11110F] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#11110F]",
        secondary:
          "border-2 border-[#11110F] bg-[#2457FF] text-[#F3EEDF] shadow-[4px_4px_0px_#11110F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#1B44D6] hover:shadow-[6px_6px_0px_#11110F] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#11110F]",
        outline:
          "border-[1.5px] border-[#11110F] bg-[#FAF7EE] text-[#11110F] shadow-[2px_2px_0px_#11110F] hover:bg-[#E6DCC5] active:translate-x-px active:translate-y-px active:shadow-none",
        dark:
          "border-2 border-[#11110F] bg-[#090A09] text-[#F3EEDF] shadow-[4px_4px_0px_#FF5722] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#202321]",
        ghost:
          "border border-transparent bg-transparent text-[#11110F] shadow-none hover:border-[#11110F]/40 hover:bg-[#E6DCC5]/70",
        danger:
          "border-[1.5px] border-[#11110F] bg-[#C93B2B] text-[#FAF7EE] shadow-[2px_2px_0px_#11110F] hover:bg-[#A82E20]",
      },
      size: {
        sm: "h-9 px-3 text-[11px]",
        md: "h-11 px-5 text-xs",
        lg: "h-12 px-6 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
