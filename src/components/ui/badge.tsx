import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#FF5512]/30 bg-[#FF5512]/12 text-[#FFB18A]",
        cyan: "border-[#22D3EE]/30 bg-[#22D3EE]/12 text-[#67E8F9]",
        success: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#4ADE80]",
        warning: "border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#FBBF24]",
        destructive: "border-[#EF4444]/30 bg-[#EF4444]/12 text-[#F87171]",
        muted: "border-white/[0.09] bg-white/[0.05] text-[#9AA4B8]",
        pg: "border-[#38BDF8]/30 bg-[#38BDF8]/12 text-[#7DD3FC]",
        mysql: "border-[#FF5512]/30 bg-[#FF5512]/12 text-[#FFB18A]",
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
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
