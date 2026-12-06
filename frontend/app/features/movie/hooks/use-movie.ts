import { useQuery } from "@tanstack/react-query";

import { movieApi } from "../api/movie.api";
import { movieKeys } from "../movie.keys";

export function useMovie(id: number) {
  return useQuery({
    queryKey: movieKeys.detail(id),

    queryFn: ({ signal }) => movieApi.getById(id, signal),

    enabled: Number.isSafeInteger(id) && id > 0,
  });
}
