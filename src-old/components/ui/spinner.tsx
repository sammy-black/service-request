import { LoaderIcon } from "lucide-react";
import type { ComponentProps } from "react";

export function Spinner({
  className = "",
  ...props
}: ComponentProps<typeof LoaderIcon>) {
  return (
    <LoaderIcon
      aria-label="Loading"
      className={`size-4 animate-spin ${className}`}
      role="status"
      {...props}
    />
  );
}
