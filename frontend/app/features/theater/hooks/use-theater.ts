import { useQuery } from "@tanstack/react-query";
import { theaterQueries } from "../theater.queries";

export function useTheater(id: number) {
  return useQuery(theaterQueries.detail(id));
}
