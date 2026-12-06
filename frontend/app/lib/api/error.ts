import axios from "axios";
import type { ApiErrorResponse } from "./types";

export class ApiError extends Error {
  readonly status: number | null;
  readonly code?: string;

  constructor(message: string, status: number | null = null, code?: string) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const status = error.response?.status ?? null;
    const serverMessage = error.response?.data?.message;

    let message = "Something went wrong. Please try again.";

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      message = "The request timed out. Please try again.";
    } else if (!error.response) {
      message = "Unable to connect to the server.";
    } else if (typeof serverMessage === "string" && serverMessage.trim()) {
      message = serverMessage;
    }

    return new ApiError(message, status, error.code);
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError("An unexpected error occurred.");
}
