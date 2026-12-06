import type { PaginationParams, PaginatedResponse } from "~/lib/api/types";

export interface Movie {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  language: string;
  genre: string;
  certificate: string;
  poster_url: string;
  release_date: string | null;
  is_active: boolean;
}

export interface MovieFilters extends PaginationParams {
  search?: string;
  language?: string;
  genre?: string;
  is_active?: boolean;
  has_shows?: boolean;
}

export type MovieListResponse = PaginatedResponse<Movie>;

export interface CreateMovieRequest {
  title: string;
  duration_minutes: number;
  description?: string;
  language?: string;
  genre?: string;
  certificate?: string;
  poster_url?: string;
  release_date?: string | null;
  is_active?: boolean;
}

export type UpdateMovieRequest = Partial<CreateMovieRequest>;
