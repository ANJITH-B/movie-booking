import { useQuery } from "@tanstack/react-query";
import { theaterQueries } from "../theater.queries";

export function useTheaters() {
  return useQuery(theaterQueries.list());
}
