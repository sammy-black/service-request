import type { RequestStatus } from "@/features/requests/types";

const chartRows: {
  status: RequestStatus;
  label: string;
  color: string;
}[] = [
  { status: "pending", label: "Pending", color: "#c26b00" },
  { status: "accepted", label: "Accepted", color: "#16834b" },
  { status: "completed", label: "Completed", color: "#4267d5" },
  { status: "cancelled", label: "Cancelled", color: "#667085" },
];

export function RequestStatusChart({
  counts,
}: {
  counts: Record<RequestStatus, number>;
}) {
  const maximum = Math.max(...chartRows.map(({ status }) => counts[status]), 1);
  const chartDescription = chartRows
    .map(({ status, label }) => `${label}: ${counts[status]}`)
    .join(", ");

  return (
    <section
      aria-label="Request status distribution"
      className="mt-5 rounded-xl border border-(--border) bg-(--surface) p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-semibold">Requests by status</h2>
          <p className="mt-1 text-xs text-(--muted)">
            Distribution across all service requests
          </p>
        </div>
        <p className="text-xs text-(--muted)">All requests</p>
      </div>
      <svg
        aria-label={chartDescription}
        className="h-auto w-full"
        role="img"
        viewBox="0 0 600 176"
      >
        {chartRows.map(({ status, label, color }, index) => {
          const count = counts[status];
          const y = 8 + index * 42;
          const barWidth = (count / maximum) * 390;

          return (
            <g key={status}>
              <text
                className="fill-(--foreground) text-[13px]"
                dominantBaseline="middle"
                x="0"
                y={y + 12}
              >
                {label}
              </text>
              <rect
                className="fill-(--background)"
                height="20"
                rx="6"
                width="390"
                x="112"
                y={y + 2}
              />
              <rect
                fill={color}
                height="20"
                rx="6"
                width={count === 0 ? 0 : Math.max(barWidth, 4)}
                x="112"
                y={y + 2}
              />
              <text
                className="fill-(--foreground) text-[13px] font-semibold"
                dominantBaseline="middle"
                textAnchor="end"
                x="590"
                y={y + 12}
              >
                {count}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
