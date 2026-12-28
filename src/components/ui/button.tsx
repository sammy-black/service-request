import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "default" | "destructive" | "ghost" | "outline";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", type = "button", ...props }, ref) => {
    const variantClass = {
      default: "bg-(--accent) text-white hover:opacity-90",
      destructive: "bg-red-600 text-white hover:bg-red-700",
      ghost: "border border-transparent bg-transparent hover:bg-(--accent)/5",
      outline:
        "border border-(--border) bg-transparent hover:bg-black/5 dark:hover:bg-white/5",
    }[variant];

    return (
      <button
        {...props}
        ref={ref}
        type={type}
        className={`inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:pointer-events-none disabled:opacity-60 ${variantClass} ${className}`}
      />
    );
  },
);

Button.displayName = "Button";
