import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;

export function DialogContent({
  className = "",
  children,
  ...props
}: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-[2000] bg-black/50 backdrop-blur-[2px]" />
      <DialogPrimitive.Popup
        className={`fixed top-1/2 left-1/2 z-[2001] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-xl border border-(--border) bg-(--surface) p-5 text-(--foreground) shadow-xl outline-none sm:p-6 ${className}`}
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return <div className={`flex flex-col gap-1.5 ${className}`} {...props} />;
}

export function DialogTitle({
  className = "",
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={`text-lg leading-tight font-semibold ${className}`}
      {...props}
    />
  );
}

export function DialogDescription({
  className = "",
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      className={`text-sm text-(--muted) ${className}`}
      {...props}
    />
  );
}

export function DialogFooter({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`flex flex-col-reverse gap-2 border-t border-(--border) pt-4 sm:flex-row sm:justify-end ${className}`}
      {...props}
    />
  );
}
