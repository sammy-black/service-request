import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type LabelProps = ComponentPropsWithoutRef<"label">;

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className = "", ...props }, ref) => (
    <label
      {...props}
      ref={ref}
      className={`text-sm leading-none font-medium ${className}`}
    />
  ),
);

Label.displayName = "Label";
