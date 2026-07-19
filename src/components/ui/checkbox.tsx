import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <label htmlFor={inputId} className={cn("group flex items-start gap-2.5 cursor-pointer select-none", className)}>
        <span className="relative mt-0.5 shrink-0">
          <input ref={ref} type="checkbox" id={inputId} className="peer sr-only" {...props} />
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-md border border-border-strong bg-surface transition-colors",
              "peer-checked:bg-primary peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40",
              "[&>svg]:opacity-0 [&>svg]:scale-75 peer-checked:[&>svg]:opacity-100 peer-checked:[&>svg]:scale-100"
            )}
          >
            <Check className="size-3.5 text-white transition-all" />
          </span>
        </span>
        {label && <span className="text-sm text-foreground leading-relaxed">{label}</span>}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
