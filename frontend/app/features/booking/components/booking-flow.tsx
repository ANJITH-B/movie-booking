import { useEffect, useState, useRef } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  CheckCircle,
  Clock,
  Copy,
  MapPin,
  Ticket,
} from "lucide-react";
import { MovieMiniCard } from "~/features/movie/components/movie-mini-card";
import { BookingOverlay } from "~/components/ui/booking-overlay";
import { showKeys } from "~/features/show/show.keys";
import type { Show } from "~/features/show/types/show.types";
import { formatShowTime, getShowDate } from "~/features/show/utils/show.utils";
import { ShowtimeButton } from "~/features/show/components/showtime-button";
import { bookingApi } from "../api/booking.api";
import { useSeatAvailability } from "../hooks/use-seat-availability";
import type { Booking, Hold, ConfirmRequest } from "../types/booking.types";
import { SeatGrid } from "./seat-grid";
const primary =
  "min-h-10 rounded-control bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50";
const field =
  "w-full rounded-control border border-border-strong bg-surface p-3 text-sm";
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Request failed. Please try again.";
export function BookingFlow({
  show,
  siblingShows,
  onClose,
}: {
  show: Show;
  siblingShows?: Show[];
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [activeShow, setActiveShow] = useState(show);
  const [hold, setHold] = useState<Hold | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [now, setNow] = useState(Date.now());
  const [retryPayload, setRetryPayload] = useState<ConfirmRequest | null>(null);
  const [copied, setCopied] = useState(false);
  const lock = useRef(false);
  const seats = useSeatAvailability(activeShow.id, !booking);
  const refresh = () =>
    void client.invalidateQueries({ queryKey: showKeys.seats(activeShow.id) });
  const create = useMutation({
    mutationFn: (ids: number[]) => bookingApi.hold(activeShow.id, ids),
    retry: false,
  });
  const release = useMutation({
    mutationFn: (id: string) => bookingApi.release(id),
    retry: false,
  });
  const confirm = useMutation({ mutationFn: bookingApi.confirm, retry: false });
  const busy = create.isPending || release.isPending || confirm.isPending;
  const validIds = selected.filter((id) =>
    seats.data?.seats.some(
      (s) => s.show_seat_id === id && s.status === "available",
    ),
  );
  const seconds = hold
    ? Math.max(0, Math.ceil((Date.parse(hold.expires_at) - now) / 1000))
    : 0;
  useEffect(() => {
    if (!hold || booking) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [hold, booking]);
  async function start() {
    if (lock.current || !validIds.length || !seats.data?.bookable) return;
    lock.current = true;
    setError("");
    try {
      const result = await create.mutateAsync(validIds);
      setNow(Date.now());
      setHold(result);
    } catch (e) {
      setError(message(e));
    } finally {
      lock.current = false;
      refresh();
    }
  }
  async function back(close = false) {
    if (lock.current || retryPayload) return;
    if (!hold) {
      onClose();
      return;
    }
    lock.current = true;
    setError("");
    try {
      if (Date.parse(hold.expires_at) > Date.now())
        await release.mutateAsync(hold.id);
      setHold(null);
      setSelected([]);
      if (close) onClose();
    } catch (e) {
      setError(message(e));
    } finally {
      lock.current = false;
      refresh();
    }
  }
  async function submit() {
    if (
      lock.current ||
      !hold ||
      (!retryPayload && Date.parse(hold.expires_at) <= Date.now())
    )
      return;
    const payload = retryPayload ?? {
      hold_id: hold.id,
      customer_name: name.trim(),
      phone: phone.trim(),
    };
    lock.current = true;
    setError("");
    try {
      const result = await confirm.mutateAsync(payload);
      setBooking(result);
      setRetryPayload(null);
      setHold(null);
    } catch (e) {
      const status = (e as { status?: number | null })?.status;
      setError(message(e));
      if (!status || status >= 500) {
        setRetryPayload(payload);
      } else {
        setRetryPayload(null);
      }
    } finally {
      lock.current = false;
      refresh();
    }
  }
  function switchShow(s: Show) {
    setActiveShow(s);
    setSelected([]);
    setError("");
  }
  const showSubtitle = (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-secondary">
      <span className="flex items-center gap-1">
        <MapPin className="size-3 shrink-0" />
        {activeShow.theater?.name ?? "Theatre"}
      </span>
      <span className="flex items-center gap-1">
        <Calendar className="size-3 shrink-0" />
        {getShowDate(activeShow.show_date)}
      </span>
      <span className="flex items-center gap-1">
        <Clock className="size-3 shrink-0" />
        {formatShowTime(activeShow.start_time)}
      </span>
    </div>
  );

  const timeslots =
    siblingShows && siblingShows.length > 1 ? (
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-text-secondary">Show time</p>
        <div className="flex flex-wrap gap-2">
          {siblingShows.map((s) => (
            <ShowtimeButton
              key={s.id}
              time={s.start_time}
              selected={s.id === activeShow.id}
              disabled={busy}
              onSelect={() => switchShow(s)}
            />
          ))}
        </div>
      </div>
    ) : null;
  const alert = error ? (
    <p
      role="alert"
      className="rounded-md border border-border p-3 text-sm text-danger-text"
    >
      {error}
    </p>
  ) : null;
  if (booking)
    return (
      <BookingOverlay key="success" title="Booking confirmed" onClose={onClose}>
        <div className="flex flex-col gap-5 overflow-y-auto p-5">
          {/* Success hero */}
          <div className="flex flex-col items-center pt-2 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-success-bg">
              <CheckCircle className="size-8 text-success" />
            </div>
            <h3 className="text-base font-semibold">
              Your booking is confirmed!
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              {booking.customer_name}, your seats are reserved.
            </p>
          </div>

          {/* Movie card */}
          {activeShow.movie && <MovieMiniCard movie={activeShow.movie} />}

          {/* Booking code */}
          <div className="rounded-lg border border-border bg-surface-secondary px-4 py-3">
            <p className="mb-1.5 text-xs text-text-secondary">Booking code</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-2xl font-semibold tracking-widest">
                {booking.booking_code}
              </p>
              <button
                type="button"
                className="flex shrink-0 items-center gap-1.5 rounded-control border border-border px-3 py-1.5 text-xs font-medium transition-interactive hover:bg-surface-hover"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(booking.booking_code);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? (
                  <Check className="size-3.5 text-success" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Show details */}
          <div className="divide-y divide-border rounded-lg border border-border text-sm">
            <div className="flex items-center gap-3 px-4 py-3">
              <MapPin className="size-4 shrink-0 text-text-secondary" />
              {booking.show.theater.name}
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <Calendar className="size-4 shrink-0 text-text-secondary" />
              {getShowDate(booking.show.show_date)}
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <Clock className="size-4 shrink-0 text-text-secondary" />
              {formatShowTime(booking.show.start_time)}
            </div>
            <div className="flex items-start gap-3 px-4 py-3">
              <Ticket className="mt-0.5 size-4 shrink-0 text-text-secondary" />
              <div className="flex flex-wrap gap-1.5">
                {booking.seats.map((s) => (
                  <span
                    key={s.label}
                    className="rounded-full bg-accent-subtle px-2.5 py-0.5 text-xs font-medium text-success-text"
                  >
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-text-secondary">
            Keep your booking code and phone number for future lookup.
          </p>

          <button className={`${primary} w-full`} onClick={onClose}>
            Done
          </button>
        </div>
      </BookingOverlay>
    );
  if (hold)
    return (
      <BookingOverlay
        key="checkout"
        title={activeShow.movie?.title ?? "Checkout"}
        subtitle={showSubtitle}
        busy={busy || !!retryPayload}
        onClose={() => void back(true)}
      >
        <form
          className="flex flex-col overflow-y-auto"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="space-y-5 p-5">
            {/* Summary card */}
            <div className="rounded-lg border border-border bg-surface-secondary">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="flex items-center gap-1.5 text-sm text-text-secondary">
                  <Clock className="size-3.5 shrink-0" />
                  Reservation expires in
                </span>
                <span
                  role="timer"
                  className={`font-semibold tabular-nums ${seconds > 0 && seconds < 60 ? "text-danger-text" : ""}`}
                >
                  {seconds
                    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
                    : "Expired"}
                </span>
              </div>
              <div className="border-t border-border px-4 py-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs text-text-secondary">
                  <Ticket className="size-3.5 shrink-0" />
                  Selected seats
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {hold.seats.map((s) => (
                    <span
                      key={s.label}
                      className="rounded-full bg-accent-subtle px-2.5 py-0.5 text-xs font-medium text-success-text"
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Alerts */}
            {alert}
            {retryPayload && (
              <p
                role="alert"
                className="rounded-md border border-warning bg-warning-bg p-3 text-sm text-warning-text"
              >
                Booking result is uncertain. Retry with the same details to
                recover the confirmation safely.
              </p>
            )}

            {/* Customer details */}
            <div className="space-y-3">
              <p className="text-sm font-medium">Your details</p>
              <label className="block space-y-1.5 text-sm">
                <span className="text-text-secondary">Full name</span>
                <input
                  className={field}
                  required
                  value={name}
                  disabled={busy || !!retryPayload || !seconds}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-text-secondary">Phone number</span>
                <input
                  className={field}
                  type="tel"
                  required
                  value={phone}
                  disabled={busy || !!retryPayload || !seconds}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                />
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-border p-5">
            <button
              type="button"
              className="h-10 flex-1 rounded-control border border-border-strong text-sm text-text-secondary transition-interactive hover:bg-surface-hover hover:text-text-primary disabled:opacity-50"
              disabled={busy || !!retryPayload}
              onClick={() => void back()}
            >
              {release.isPending ? "Releasing…" : "Back to seat selection"}
            </button>
            <button
              type="submit"
              className={`${primary} flex-1`}
              disabled={
                busy ||
                (!retryPayload &&
                  (!seconds ||
                    !name.trim() ||
                    !/^\+?\d{7,15}$/.test(phone.trim())))
              }
            >
              {confirm.isPending
                ? "Confirming…"
                : retryPayload
                  ? "Retry confirmation"
                  : "Confirm booking"}
            </button>
          </div>
        </form>
      </BookingOverlay>
    );
  const selectedLabels =
    seats.data?.seats
      .filter(
        (s) =>
          s.show_seat_id !== undefined && validIds.includes(s.show_seat_id),
      )
      .map((s) => s.label)
      .filter((l): l is string => !!l) ?? [];

  return (
    <BookingOverlay
      key="seats"
      title={activeShow.movie?.title ?? "Select seats"}
      subtitle={showSubtitle}
      drawer
      busy={busy}
      onClose={onClose}
    >
      {timeslots && (
        <div className="shrink-0 border-b border-border px-5 py-3">
          {timeslots}
        </div>
      )}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col px-5 pt-5 pb-2">
        <h3 className="shrink-0 text-sm font-bold mb-4">Select seats</h3>
        {alert}
        <div className="flex flex-1 flex-col items-center justify-center">
          {seats.isPending ? (
            <p role="status">Loading seats…</p>
          ) : seats.isError ? (
            <div role="alert">
              {message(seats.error)}{" "}
              <button
                className="underline"
                onClick={() => void seats.refetch()}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {!seats.data.bookable && (
                <p role="alert">This show is no longer bookable.</p>
              )}
              <SeatGrid
                layout={seats.data}
                selected={validIds}
                disabled={busy}
                onToggle={(id) =>
                  setSelected((old) =>
                    old.includes(id)
                      ? old.filter((x) => x !== id)
                      : [...old.filter((x) => validIds.includes(x)), id],
                  )
                }
              />
              {validIds.length !== selected.length && (
                <p role="status" className="text-xs text-danger-text ">
                  Some selected seats are no longer available.
                </p>
              )}
            </>
          )}
        </div>
      </div>
      <footer className="shrink-0 flex items-center gap-4 border-t border-border bg-surface px-5 py-4 md:h-20">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">
            {validIds.length} seats selected
          </p>
          {selectedLabels.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {selectedLabels.map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-accent-subtle px-2 py-0.5 text-xs font-medium text-success-text"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          className={`${primary} flex shrink-0 items-center gap-2`}
          disabled={
            busy || seats.isError || !seats.data?.bookable || !validIds.length
          }
          onClick={() => void start()}
        >
          <Ticket className="size-4" />
          {create.isPending ? "Reserving…" : "Continue to Checkout"}
        </button>
      </footer>
    </BookingOverlay>
  );
}
