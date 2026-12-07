import { apiClient } from "~/lib/api/client";
import type {
  Show,
  ShowFilters,
  ShowListResponse,
  CreateShowRequest,
  UpdateShowRequest,
} from "../types/show.types";

const BASE_PATH = "/shows";
export const showApi = {
  async getAll(
    filters: ShowFilters = {},
    signal?: AbortSignal,
  ): Promise<ShowListResponse> {
    const { data } = await apiClient.get<ShowListResponse>(BASE_PATH, {
      params: filters,
      signal,
    });
    return data;
  },
  async getById(id: number, signal?: AbortSignal): Promise<Show> {
    const { data } = await apiClient.get<Show>(`${BASE_PATH}/${id}`, {
      signal,
    });
    return data;
  },
  async create(payload: CreateShowRequest): Promise<Show> {
    const { data } = await apiClient.post<Show>(BASE_PATH, payload);
    return data;
  },
  async update(id: number, payload: UpdateShowRequest): Promise<Show> {
    const { data } = await apiClient.patch<Show>(`${BASE_PATH}/${id}`, payload);
    return data;
  },
};
