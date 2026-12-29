import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-sm text-[#F3F5F9] placeholder:text-[#687389] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-sm text-[#F3F5F9] placeholder:text-[#687389] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Input, Textarea };
