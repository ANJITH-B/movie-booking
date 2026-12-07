import { apiClient } from "~/lib/api/client";
import type {
  Booking,
  LookupRequest,
  ConfirmRequest,
  Hold,
  SeatLayout,
} from "../types/booking.types";
export const bookingApi = {
  async lookup(payload: LookupRequest) {
    return (await apiClient.post<Booking>("/bookings/lookup", payload)).data;
  },
  async seats(id: number, signal?: AbortSignal) {
    return (await apiClient.get<SeatLayout>(`/shows/${id}/seats`, { signal }))
      .data;
  },
  async hold(id: number, ids: number[]) {
    return (
      await apiClient.post<Hold>(`/shows/${id}/holds`, { show_seat_ids: ids })
    ).data;
  },
  async release(id: string) {
    return (await apiClient.delete<Hold>(`/holds/${id}`)).data;
  },
  async confirm(payload: ConfirmRequest) {
    return (await apiClient.post<Booking>("/bookings", payload)).data;
  },
};
