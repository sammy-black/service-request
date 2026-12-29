import type { Provider } from "@/features/providers/types";
import { apiRequest } from "@/lib/api-client";

export const fetchProviders = () =>
  apiRequest<{ items: Provider[] }>("/api/providers");
