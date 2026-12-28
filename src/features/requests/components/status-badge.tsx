import type { RequestStatus } from "@/features/requests/types";

const statusStyles: Record<RequestStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  accepted:
    "border-blue-500/30 bg-blue-500/10 text-blue-800 dark:text-blue-300",
  completed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  cancelled: "border-(--border) bg-(--background) text-(--muted)",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
