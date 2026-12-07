import { apiClient } from "~/lib/api/client";
import type { Theater, CreateTheaterRequest, UpdateTheaterRequest } from "../types/theater.types";

const BASE_PATH = "/theaters";

export const theaterApi = {
  async getAll(signal?: AbortSignal): Promise<Theater[]> {
    const { data } = await apiClient.get<Theater[]>(BASE_PATH, { signal });
    return data;
  },

  async getById(id: number, signal?: AbortSignal): Promise<Theater> {
    const { data } = await apiClient.get<Theater>(`${BASE_PATH}/${id}`, { signal });
    return data;
  },

  async create(payload: CreateTheaterRequest): Promise<Theater> {
    const { data } = await apiClient.post<Theater>(BASE_PATH, payload);
    return data;
  },

  async update(id: number, payload: UpdateTheaterRequest): Promise<Theater> {
    const { data } = await apiClient.patch<Theater>(`${BASE_PATH}/${id}`, payload);
    return data;
  },
};
