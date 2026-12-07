import { useQuery } from "@tanstack/react-query";
import { showApi } from "../api/show.api";
import { showKeys } from "../show.keys";
import type { Show } from "../types/show.types";
export function useCustomerShows(
  movieId: number,
  date: string | undefined,
  enabled: boolean,
) {
  const filters = {
    movie_id: movieId,
    date,
    status: "scheduled" as const,
    upcoming: true,
    limit: 100,
  };
  return useQuery({
    queryKey: [...showKeys.list(filters), "all-pages"],
    enabled,
    refetchInterval: 30000,
    queryFn: async ({ signal }) => {
      const shows = new Map<number, Show>();
      for (let page = 1; ; page++) {
        const result = await showApi.getAll({ ...filters, page }, signal);
        for (const show of result.data ?? []) shows.set(show.id, show);
        if (page >= result.total_pages) break;
      }
      return [...shows.values()];
    },
  });
}
