import type { Provider, RequestRecord } from "@/features/requests/types";
import { createSeedData } from "@/server/seed";

type StoreState = {
  requests: RequestRecord[];
  providers: Provider[];
};

type GlobalWithStore = typeof globalThis & {
  __serviceRequestStore?: StoreState;
};

const globalWithStore = globalThis as GlobalWithStore;

const getStore = (): StoreState => {
  globalWithStore.__serviceRequestStore ??= createSeedData();
  return globalWithStore.__serviceRequestStore;
};

export const getAllRequests = (): RequestRecord[] => getStore().requests;

export const getRequestById = (id: string): RequestRecord | undefined =>
  getStore().requests.find((request) => request.id === id);

export const getAllProviders = (): Provider[] => getStore().providers;

export const cancelRequest = (
  id: string,
  updatedAt: string,
): RequestRecord | undefined => {
  const request = getRequestById(id);

  if (!request || request.status !== "pending") return undefined;

  request.status = "cancelled";
  request.updatedAt = updatedAt;
  request.version += 1;
  return request;
};
