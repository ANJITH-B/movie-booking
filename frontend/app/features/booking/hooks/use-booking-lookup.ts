import { useMutation } from "@tanstack/react-query";
import { bookingApi } from "../api/booking.api";
export function useBookingLookup() {
  return useMutation({
    mutationFn: bookingApi.lookup,
    retry: false,
    gcTime: 0,
  });
}
