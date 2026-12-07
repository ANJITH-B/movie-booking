import { Link } from "react-router";
import { ChevronLeft } from "lucide-react";
import { BookingLookupForm } from "~/features/booking/components/booking-lookup-form";
import { BookingTicket } from "~/features/booking/components/booking-ticket";
import { useBookingLookup } from "~/features/booking/hooks/use-booking-lookup";
export default function ViewBookingRoute() {
  const lookup = useBookingLookup();
  return (
    <div className="mx-auto max-w-lg space-y-4 p-3 md:p-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-text-secondary"
      >
        <ChevronLeft className="size-4" /> All movies
      </Link>
      <section className="space-y-5 rounded-2xl bg-surface p-5 md:p-6">
        <header className="space-y-2">
          <h1 className="text-lg font-bold">View booking</h1>
          <p className="text-sm text-text-secondary">
            Enter your booking code and registered phone number to retrieve your
            ticket.
          </p>
        </header>
        <BookingLookupForm
          pending={lookup.isPending}
          onLookup={(value) => {
            lookup.reset();
            lookup.mutate(value);
          }}
        />
        {lookup.isError && (
          <p role="alert" className="text-sm text-status-danger-text">
            {lookup.error.message ||
              "Unable to find booking. Please try again."}
          </p>
        )}
      </section>
      {lookup.isSuccess && (
        <BookingTicket key={lookup.data.id} booking={lookup.data} />
      )}
    </div>
  );
}
