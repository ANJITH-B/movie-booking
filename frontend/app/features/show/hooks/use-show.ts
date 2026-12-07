import { useQuery } from "@tanstack/react-query";
import { showQueries } from "../show.queries";

export function useShow(id: number) {
  return useQuery(showQueries.detail(id));
}
