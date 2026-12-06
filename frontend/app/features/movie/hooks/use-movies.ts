import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { movieApi } from "../api/movie.api";
import { movieKeys } from "../movie.keys";
import type { MovieFilters } from "../types/movie.types";

export function useMovies(filters: MovieFilters = {}) {
  return useQuery({
    queryKey: movieKeys.list(filters),

    queryFn: ({ signal }) => movieApi.getAll(filters, signal),

    placeholderData: keepPreviousData,
  });
}
