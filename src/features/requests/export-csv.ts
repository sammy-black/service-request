import type { RequestRecord } from "@/features/requests/types";

const csvCell = (value: string | number) => {
  const stringValue = String(value);
  const safeValue =
    typeof value === "string" && /^[\s]*[=+\-@]/.test(stringValue)
      ? `'${stringValue}`
      : stringValue;
  return `"${safeValue.replaceAll('"', '""')}"`;
};

export const requestsToCsv = (
  requests: RequestRecord[],
  providerNames: Map<string, string>,
) => {
  const rows = [
    [
      "Request ID",
      "Customer",
      "Provider",
      "Status",
      "Pickup latitude",
      "Pickup longitude",
      "Destination latitude",
      "Destination longitude",
      "Created at",
      "Updated at",
    ],
    ...requests.map((request) => [
      request.id,
      request.customerName,
      request.providerId
        ? (providerNames.get(request.providerId) ?? request.providerId)
        : "Unassigned",
      request.status,
      request.pickup.lat,
      request.pickup.lng,
      request.destination.lat,
      request.destination.lng,
      request.createdAt,
      request.updatedAt,
    ]),
  ];

  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
};
