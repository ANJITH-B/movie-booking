import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "~/lib/api/error";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: 5 * 60 * 1000,

        refetchOnWindowFocus: true,
        refetchOnReconnect: true,

        retry: (failureCount, error) => {
          if (
            error instanceof ApiError &&
            error.status !== null &&
            error.status >= 400 &&
            error.status < 500
          ) {
            return false;
          }

          return failureCount < 2;
        },
      },

      mutations: {
        retry: false,
      },
    },
  });
}
