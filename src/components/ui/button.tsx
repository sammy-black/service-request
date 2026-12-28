import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "default" | "outline";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", type = "button", ...props }, ref) => {
    const variantClass =
      variant === "outline"
        ? "border border-[var(--border)] bg-transparent hover:bg-black/5 dark:hover:bg-white/5"
        : "bg-[var(--accent)] text-white hover:opacity-90";

    return (
      <button
        {...props}
        ref={ref}
        type={type}
        className={`inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:pointer-events-none disabled:opacity-60 ${variantClass} ${className}`}
      />
    );
  },
);

Button.displayName = "Button";
