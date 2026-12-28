import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type InputProps = ComponentPropsWithoutRef<"input">;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type, ...props }, ref) => (
    <input
      {...props}
      ref={ref}
      type={type}
      className={`min-h-11 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm transition-colors outline-none placeholder:text-[var(--muted)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500 aria-invalid:ring-2 aria-invalid:ring-red-500/20 ${className}`}
    />
  ),
);

Input.displayName = "Input";
