import { queryOptions } from "@tanstack/react-query";
import { theaterApi } from "./api/theater.api";
import { theaterKeys } from "./theater.keys";

export const theaterQueries = {
  list: () => queryOptions({
    queryKey: theaterKeys.list(),
    queryFn: ({ signal }) => theaterApi.getAll(signal),
  }),
  detail: (id: number) => queryOptions({
    queryKey: theaterKeys.detail(id),
    queryFn: ({ signal }) => theaterApi.getById(id, signal),
    enabled: Number.isSafeInteger(id) && id > 0,
  }),
};
