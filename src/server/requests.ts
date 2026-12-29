import {
  REQUEST_STATUSES,
  type RequestListResult,
  type RequestRecord,
} from "@/features/requests/types";
import type { RequestListQuery } from "@/features/requests/schemas";
import { getAllRequests } from "@/server/store";

const compareValues = (left: string, right: string) =>
  left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });

const compareRequests = (
  left: RequestRecord,
  right: RequestRecord,
  sort: RequestListQuery["sort"],
) => compareValues(String(left[sort]), String(right[sort]));

export const listRequests = (query: RequestListQuery): RequestListResult => {
  const allRequests = getAllRequests();
  const normalizedSearch = query.search.toLocaleLowerCase();
  const filteredRequests = allRequests.filter((request) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      request.id.toLocaleLowerCase().includes(normalizedSearch) ||
      request.customerName.toLocaleLowerCase().includes(normalizedSearch);

    return matchesSearch && (!query.status || request.status === query.status);
  });

  const direction = query.order === "asc" ? 1 : -1;
  const sortedRequests = [...filteredRequests].sort(
    (left, right) => direction * compareRequests(left, right, query.sort),
  );
  const startIndex = (query.page - 1) * query.pageSize;
  const statusCounts = Object.fromEntries(
    REQUEST_STATUSES.map((status) => [
      status,
      allRequests.filter((request) => request.status === status).length,
    ]),
  ) as RequestListResult["statusCounts"];

  return {
    items: sortedRequests.slice(startIndex, startIndex + query.pageSize),
    page: {
      current: query.page,
      pageSize: query.pageSize,
      totalItems: filteredRequests.length,
      totalPages: Math.ceil(filteredRequests.length / query.pageSize),
    },
    statusCounts,
  };
};
