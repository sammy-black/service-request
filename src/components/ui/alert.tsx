import type { ReactNode } from "react";

type AlertProps = {
  children: ReactNode;
  variant?: "default" | "destructive";
  role?: "alert" | "status";
};

export function Alert({
  children,
  role = "alert",
  variant = "default",
}: AlertProps) {
  const variantClass =
    variant === "destructive"
      ? "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-300"
      : "border-[var(--border)] bg-black/5 dark:bg-white/5";

  return (
    <div
      className={`rounded-md border p-3 text-sm ${variantClass}`}
      role={role}
    >
      {children}
    </div>
  );
}
