import { useQuery } from "@tanstack/react-query";
import { showQueries } from "../show.queries";
import type { ShowFilters } from "../types/show.types";

export function useShows(filters: ShowFilters = {}, enabled = true) {
  return useQuery({ ...showQueries.list(filters), enabled });
}
