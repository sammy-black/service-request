import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

export const Select = SelectPrimitive.Root;

export function SelectValue(props: SelectPrimitive.Value.Props) {
  return <SelectPrimitive.Value {...props} />;
}

export function SelectTrigger({
  className = "",
  children,
  ...props
}: SelectPrimitive.Trigger.Props) {
  return (
    <SelectPrimitive.Trigger
      className={`inline-flex min-h-11 items-center justify-between gap-2 rounded-md border border-(--border) bg-(--surface) px-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500 ${className}`}
      {...props}
    >
      {children}
      <ChevronDown aria-hidden="true" className="size-4 text-(--muted)" />
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({
  className = "",
  children,
  ...props
}: SelectPrimitive.Popup.Props) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner className="z-50" sideOffset={4}>
        <SelectPrimitive.Popup
          className={`max-h-72 min-w-(--anchor-width) overflow-y-auto rounded-md border border-(--border) bg-(--surface) p-1 text-(--foreground) shadow-lg ${className}`}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  className = "",
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      className={`flex min-h-9 cursor-default items-center justify-between gap-3 rounded px-2.5 text-sm outline-none data-disabled:opacity-50 data-highlighted:bg-(--background) data-highlighted:text-(--foreground) ${className}`}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <Check aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
