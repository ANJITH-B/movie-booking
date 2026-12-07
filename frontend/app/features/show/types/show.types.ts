import type { PaginationParams, PaginatedResponse } from "~/lib/api/types";
import type { Movie } from "~/features/movie/types/movie.types";
import type { Theater } from "~/features/theater/types/theater.types";

export type ShowStatus = "scheduled" | "cancelled";
type Timestamps = { created_at: string; updated_at: string };
export interface Show extends Timestamps {
  id: number;
  movie_id: number;
  theater_id: number;
  show_date: string;
  start_time: string;
  status: ShowStatus;
  movie?: (Movie & Timestamps) | null;
  theater?: (Theater & Timestamps) | null;
}
export interface ShowFilters extends PaginationParams {
  movie_id?: number;
  theater_id?: number;
  date?: string;
  status?: ShowStatus;
  upcoming?: boolean;
}
export type ShowListResponse = PaginatedResponse<Show>;
export interface CreateShowRequest {
  movie_id: number;
  theater_id: number;
  show_date: string;
  start_time: string;
}
export interface UpdateShowRequest {
  show_date?: string;
  start_time?: string;
  status?: ShowStatus;
}
export interface TheaterShowGroup {
  theater: Theater;
  shows: Show[];
}
