import type { ShowFilters } from "./types/show.types";

export const showKeys = {
  all: ["shows"] as const,
  lists: () => [...showKeys.all, "list"] as const,
  list: (filters: ShowFilters) => [...showKeys.lists(), filters] as const,
  details: () => [...showKeys.all, "detail"] as const,
  detail: (id: number) => [...showKeys.details(), id] as const,
  seats: (id: number) => [...showKeys.detail(id), "seats"] as const,
};
