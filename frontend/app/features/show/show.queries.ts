import { queryOptions } from "@tanstack/react-query";
import { showApi } from "./api/show.api";
import { showKeys } from "./show.keys";
import type { ShowFilters } from "./types/show.types";

export const showQueries = {
  list: (filters: ShowFilters = {}) => queryOptions({
    queryKey: showKeys.list(filters),
    queryFn: ({ signal }) => showApi.getAll(filters, signal),
  }),
  detail: (id: number) => queryOptions({
    queryKey: showKeys.detail(id),
    queryFn: ({ signal }) => showApi.getById(id, signal),
    enabled: Number.isSafeInteger(id) && id > 0,
  }),
};
