import axios from "axios";

import { env } from "~/config/env";
import { normalizeApiError } from "./error";

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    return Promise.reject(normalizeApiError(error));
  },
);
