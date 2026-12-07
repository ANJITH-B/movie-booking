import { useState } from "react";
import { Copy, Ticket } from "lucide-react";
import { Button } from "~/components/ui/button";
import type { Booking } from "../types/booking.types";
export function BookingTicket({ booking }: { booking: Booking }) {
  const [copyStatus, setCopyStatus] = useState("");
  const date = new Date(
    `${booking.show.show_date.slice(0, 10)}T00:00:00Z`,
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const time = new Date(
    `2000-01-01T${booking.show.start_time.length === 5 ? booking.show.start_time + ":00" : booking.show.start_time}Z`,
  ).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(booking.booking_code);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy unavailable. Select the code manually.");
    }
  }
  return (
    <section
      aria-label="Booking details"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="space-y-3 p-5 md:p-6">
        <div className="flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${booking.status === "confirmed" ? "bg-status-success-bg text-status-success-text" : "bg-surface-secondary text-text-secondary"}`}
          >
            {booking.status}
          </span>
          <Ticket className="size-5 text-text-secondary" />
        </div>
        <h2 className="text-xl font-semibold">{booking.show.movie.title}</h2>
        <p className="text-sm text-text-secondary">
          {booking.show.theater.name}
        </p>
        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4">
          {[
            ["Date", date],
            ["Showtime", time],
            ["Customer", booking.customer_name],
            ["Seats", booking.seats.map((s) => s.label).join(", ")],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-text-secondary">{label}</dt>
              <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="space-y-2 border-t border-dashed border-border bg-surface-secondary p-5 text-center">
        <p className="text-xs text-text-secondary">Booking code</p>
        <p className="select-all text-2xl font-semibold tracking-widest">
          {booking.booking_code}
        </p>
        <Button variant="ghost" size="sm" onClick={() => void copy()}>
          <Copy className="size-4" /> Copy code
        </Button>
        <p role="status" className="text-xs text-text-secondary">
          {copyStatus}
        </p>
      </div>
    </section>
  );
}
