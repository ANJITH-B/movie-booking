import { useInfiniteQuery } from "@tanstack/react-query";
import { movieApi } from "../api/movie.api";
import { movieKeys } from "../movie.keys";
import type { MovieFilters } from "../types/movie.types";

type Filters = Omit<MovieFilters, "page">;

export function useInfiniteMovies(filters: Filters = {}) {
  return useInfiniteQuery({
    queryKey: [...movieKeys.lists(), "infinite", filters] as const,
    queryFn: async ({ pageParam, signal }) => {
      return movieApi.getAll(
        { ...filters, page: pageParam as number, limit: filters.limit ?? 15 },
        signal,
      );
    },
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
  });
}
