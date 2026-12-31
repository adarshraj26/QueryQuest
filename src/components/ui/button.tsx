import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5512]/60 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#FF5512] text-white hover:bg-[#FF6A2F] shadow-sm shadow-[#FF5512]/20 active:scale-[0.98]",
        secondary:
          "bg-[#1E2534] text-[#F3F5F9] hover:bg-[#273044] border border-white/[0.08]",
        outline:
          "border border-white/[0.12] bg-transparent text-[#F3F5F9] hover:bg-white/[0.05] hover:border-white/[0.2]",
        ghost: "text-[#9AA4B8] hover:text-[#F3F5F9] hover:bg-white/[0.06]",
        destructive:
          "bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 hover:bg-[#EF4444]/25",
        cyan: "bg-[#22D3EE]/14 text-[#22D3EE] border border-[#22D3EE]/30 hover:bg-[#22D3EE]/24",
        success:
          "bg-[#22C55E]/14 text-[#4ADE80] border border-[#22C55E]/30 hover:bg-[#22C55E]/24",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
