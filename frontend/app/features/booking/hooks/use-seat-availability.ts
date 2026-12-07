import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { showKeys } from "~/features/show/show.keys";
import { bookingApi } from "../api/booking.api";
export function useSeatAvailability(id: number, enabled: boolean) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: showKeys.seats(id),
    queryFn: ({ signal }) => bookingApi.seats(id, signal),
    enabled,
    staleTime: 0,
    refetchInterval: 10000,
  });
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let socket: WebSocket | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let delay = 1000;
    const refresh = () =>
      void client.invalidateQueries({ queryKey: showKeys.seats(id) });
    function connect() {
      if (stopped) return;
      const url = new URL(`/api/v1/shows/${id}/ws`, window.location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(url);
      socket.onopen = () => {
        delay = 1000;
        refresh();
      };
      socket.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data);
          if (event.show_id !== id) return;
          if (event.type === "seats.updated" || event.type === "show.updated")
            refresh();
          if (event.type === "show.updated")
            void client.invalidateQueries({ queryKey: showKeys.lists() });
        } catch {
          /* Ignore malformed events. */
        }
      };
      socket.onclose = () => {
        if (!stopped) {
          timer = setTimeout(connect, delay);
          delay = Math.min(delay * 2, 15000);
        }
      };
      socket.onerror = () => socket?.close();
    }
    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close();
    };
  }, [id, enabled, client]);
  return query;
}
