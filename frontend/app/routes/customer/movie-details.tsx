import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useMovie } from "~/features/movie/hooks/use-movie";
import { Skeleton } from "~/components/ui/skeleton";
import {
  DateSelector,
  DateSelectorSkeleton,
  bookingDates,
} from "~/features/show/components/date-selector";
import { ShowSelection } from "~/features/show/components/show-selection";
import { MovieMiniCard } from "~/features/movie/components/movie-mini-card";
import { useCustomerShows } from "~/features/show/hooks/use-customer-shows";
import {
  getBookingToday,
  getShowDate,
  groupShowsByTheater,
} from "~/features/show/utils/show.utils";
import { EmptyState } from "~/components/common/empty-state";
import { ErrorState } from "~/components/common/error-state";
import { ChevronLeft } from "lucide-react";
import { Button } from "~/components/ui/button";

import { BookingFlow } from "~/features/booking/components/booking-flow";
import type { Show } from "~/features/show/types/show.types";

export default function MovieDetailsRoute() {
  const { movieId } = useParams();
  const id = Number(movieId);

  return <MoviePage key={movieId} id={id} />;
}

function MoviePage({ id }: { id: number }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [bookingData, setBookingData] = useState<{
    show: Show;
    siblings: Show[];
  } | null>(null);

  const dates = bookingDates(getBookingToday());
  const raw = params.get("date");
  const valid = Number.isSafeInteger(id) && id > 0;

  const movie = useMovie(id);

  const query = useCustomerShows(
    id,
    undefined,
    valid && movie.data?.is_active === true,
  );

  const availableDates = new Set(
    groupShowsByTheater(query.data ?? []).flatMap((g) =>
      g.shows.map((s) => getShowDate(s.show_date)),
    ),
  );

  const date =
    raw && dates.includes(raw) && availableDates.has(raw)
      ? raw
      : dates.find((d) => availableDates.has(d));

  const dayLabel = date
    ? date === dates[0]
      ? "Today"
      : date === dates[1]
        ? "Tomorrow"
        : new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
            weekday: "long",
            timeZone: "UTC",
          })
    : "Today";

  const dateLabel = date
    ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      })
    : null;

  if (!valid) return <EmptyState title="Invalid movie ID" />;

  if (movie.isPending)
    return (
      <div className="space-y-4" aria-busy="true">
        <span role="status" className="sr-only">
          Loading movie
        </span>

        <div className="rounded-2xl bg-surface p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-4">
            <Skeleton shape="text" className="w-20" />

            <div className="flex overflow-hidden rounded-xl border border-border w-56">
              <Skeleton className="h-16 w-14 shrink-0 rounded-none" />

              <div className="flex-1 space-y-1.5 px-4 py-3">
                <Skeleton shape="text" className="w-3/4" />
                <Skeleton shape="text" className="w-full" />
                <Skeleton shape="text" className="w-1/2" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Skeleton className="h-9 w-36 rounded-md" />
            <Skeleton shape="text" className="w-24" />
          </div>

          <DateSelectorSkeleton />
        </div>
      </div>
    );

  if (movie.isError)
    return (
      <ErrorState
        message={movie.error.message}
        onRetry={() => void movie.refetch()}
      />
    );

  if (!movie.data.is_active) return <EmptyState title="Movie unavailable" />;

  return (
    <div className="md:space-y-4">
      <div className="md:rounded-2xl bg-surface p-3 md:p-6 space-y-3 md:space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Button onClick={() => navigate("/")} variant="ghost" size="sm">
              <ChevronLeft className="size-4" />
              <span className="hidden md:block">All movies</span>
            </Button>

            <div className="md:mt-4 pl-3">
              <h1 className="text-2xl font-bold leading-tight">{dayLabel}</h1>

              {dateLabel && (
                <p className="mt-0.5 text-sm text-text-secondary">
                  {dateLabel}
                </p>
              )}
            </div>
          </div>

          <MovieMiniCard movie={movie.data} />
        </div>

        {query.isPending ? (
          <DateSelectorSkeleton />
        ) : query.isError ? (
          <ErrorState
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <DateSelector
            dates={dates}
            value={date ?? ""}
            availableDates={availableDates}
            onChange={(next) =>
              setParams((prev) => {
                const p = new URLSearchParams(prev);
                p.set("date", next);
                return p;
              })
            }
          />
        )}
      </div>

      {query.isSuccess &&
        (date ? (
          <ShowSelection
            key={date}
            date={date}
            shows={(query.data ?? []).filter(
              (s) => getShowDate(s.show_date) === date,
            )}
            fetching={query.isFetching}
            onBook={(show, siblings) => setBookingData({ show, siblings })}
          />
        ) : (
          <EmptyState
            title="No shows available"
            description="No upcoming shows in the available booking period."
          />
        ))}

      {bookingData && (
        <BookingFlow
          key={bookingData.show.id}
          show={bookingData.show}
          siblingShows={bookingData.siblings}
          onClose={() => setBookingData(null)}
        />
      )}
    </div>
  );
}
