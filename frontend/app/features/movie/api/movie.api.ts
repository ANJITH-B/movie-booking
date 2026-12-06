import { apiClient } from "~/lib/api/client";

import type {
  Movie,
  MovieFilters,
  MovieListResponse,
  CreateMovieRequest,
  UpdateMovieRequest,
} from "../types/movie.types";

const BASE_PATH = "/movies";

export const movieApi = {
  async getAll(
    filters: MovieFilters = {},
    signal?: AbortSignal,
  ): Promise<MovieListResponse> {
    // TODO: remove temp delay
    await new Promise((r) => setTimeout(r, 2000));

    const { data } = await apiClient.get<MovieListResponse>(BASE_PATH, {
      params: filters,
      signal,
    });

    return data;
  },

  async getById(id: number, signal?: AbortSignal): Promise<Movie> {
    const { data } = await apiClient.get<Movie>(`${BASE_PATH}/${id}`, {
      signal,
    });

    return data;
  },

  async create(payload: CreateMovieRequest): Promise<Movie> {
    const { data } = await apiClient.post<Movie>(BASE_PATH, payload);

    return data;
  },

  async update(id: number, payload: UpdateMovieRequest): Promise<Movie> {
    const { data } = await apiClient.patch<Movie>(
      `${BASE_PATH}/${id}`,
      payload,
    );

    return data;
  },
};
