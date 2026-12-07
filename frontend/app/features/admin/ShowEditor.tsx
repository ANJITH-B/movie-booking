import { useState } from "react";

import {
  control,
  primary,
  secondary,
  dateAt,
  type Show,
  type Movie,
  type Theatre,
} from "./shared";
import { Field, Modal } from "./ui";
export function ShowEditor({
  item,
  movies,
  theatres,
  shows,
  save,
  close,
}: {
  item: Show;
  movies: Movie[];
  theatres: Theatre[];
  shows: Show[];
  save: (s: Show) => void;
  close: () => void;
}) {
  const [v, set] = useState(item),
    [step, setStep] = useState(1);
  const movie = movies.find((m) => m.id === v.movieId);
  const start = (s: Show) => Date.parse(`${s.date}T${s.time}:00+05:30`);
  const conflict = (time: string) => {
    const a = start({ ...v, time }),
      b = a + (movie?.duration ?? 0) * 60000;
    return shows.some(
      (s) =>
        s.id !== v.id &&
        s.theatreId === v.theatreId &&
        s.status === "scheduled" &&
        a <
          start(s) +
            (movies.find((m) => m.id === s.movieId)?.duration ?? 0) * 60000 &&
        b > start(s),
    );
  };
  const invalid = (time: string) =>
    !time ||
    !movie ||
    !v.theatreId ||
    start({ ...v, time }) <= Date.now() ||
    conflict(time);
  return (
    <Modal title={item.id ? "Edit show" : "Schedule show"} onClose={close}>
      <form
        className="grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === 1) {
            setStep(2);
            return;
          }
          if (!invalid(v.time)) save(v);
        }}
      >
        <div className="flex gap-3 text-sm">
          <span
            className={step === 1 ? "font-semibold" : "text-text-secondary"}
          >
            1. Date & movie
          </span>
          <span
            className={step === 2 ? "font-semibold" : "text-text-secondary"}
          >
            2. Time allocation
          </span>
        </div>
        {step === 1 ? (
          <>
            <Field label="Date">
              <input
                type="date"
                required
                min={dateAt()}
                className={control}
                value={v.date}
                onChange={(e) => set({ ...v, date: e.target.value })}
              />
            </Field>
            <Field label="Movie">
              <select
                required
                disabled={!!item.id}
                className={control}
                value={v.movieId}
                onChange={(e) => set({ ...v, movieId: +e.target.value })}
              >
                <option value={0}>Select movie</option>
                {movies
                  .filter((m) => m.active || m.id === item.movieId)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} · {m.duration} min
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Theatre">
              <select
                required
                disabled={!!item.id}
                className={control}
                value={v.theatreId}
                onChange={(e) => set({ ...v, theatreId: +e.target.value })}
              >
                <option value={0}>Select theatre</option>
                {theatres
                  .filter((t) => t.active || t.id === item.theatreId)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
              </select>
            </Field>
            <button
              className={primary}
              disabled={!v.movieId || !v.theatreId || !v.date}
            >
              Continue
            </button>
          </>
        ) : (
          <>
            <p className="text-sm">
              {movie?.title} · {v.date} ·{" "}
              {theatres.find((t) => t.id === v.theatreId)?.name}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {["10:00", "13:30", "17:00", "20:30"].map((time) => (
                <button
                  type="button"
                  key={time}
                  disabled={invalid(time)}
                  className={`${secondary} ${v.time === time ? "border-border-selected bg-accent-subtle" : ""}`}
                  onClick={() => set({ ...v, time })}
                >
                  {time}
                  {conflict(time) ? " · Occupied" : ""}
                </button>
              ))}
            </div>
            <Field label="Custom start time">
              <input
                required
                type="time"
                className={control}
                value={v.time}
                onChange={(e) => set({ ...v, time: e.target.value })}
              />
            </Field>
            {invalid(v.time) && (
              <p role="alert" className="text-sm text-danger-text">
                {conflict(v.time)
                  ? "This slot overlaps another scheduled show."
                  : "Choose a future time."}
              </p>
            )}
            <div className="grid gap-2 rounded-control border border-border p-3 text-sm">
              <strong>Existing schedule</strong>
              {shows
                .filter(
                  (s) =>
                    s.theatreId === v.theatreId &&
                    s.date === v.date &&
                    s.status === "scheduled" &&
                    s.id !== v.id,
                )
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((s) => (
                  <span key={s.id}>
                    {s.time} · {movies.find((m) => m.id === s.movieId)?.title}
                  </span>
                ))}
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                className={secondary}
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button className={primary} disabled={invalid(v.time)}>
                Save show
              </button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
