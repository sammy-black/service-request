"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export function AppQueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  useEffect(() => {
    const handleSessionExpired = () => {
      queryClient.clear();
      router.replace("/login?message=session-expired");
    };

    window.addEventListener("service-session-expired", handleSessionExpired);
    return () =>
      window.removeEventListener(
        "service-session-expired",
        handleSessionExpired,
      );
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
