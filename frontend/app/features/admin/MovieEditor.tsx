import { useId, useState } from "react";
import { Lock, Info } from "lucide-react";

import { control, primary, type Movie, type Show } from "./shared";
import { getShowDisplayStatus } from "./show.utils";
import { Field, Modal } from "./ui";

interface MovieEditorProps {
  item: Movie;
  shows: Show[];
  save: (movie: Movie) => void;
  close: () => void;
}

export function MovieEditor({ item, shows, save, close }: MovieEditorProps) {
  const [v, set] = useState(item);
  const durationHintId = useId();

  const isEditing = item.id > 0;

  const activeShows = isEditing
    ? shows.filter((show) => {
        if (show.movieId !== item.id) return false;
        const ds = getShowDisplayStatus(show, item.duration);
        return ds === "scheduled" || ds === "ongoing";
      })
    : [];

  const isDurationLocked = activeShows.length > 0;

  return (
    <Modal title={isEditing ? "Edit movie" : "Add movie"} onClose={close}>
      <form
        className="grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();

          if (!v.title.trim()) return;

          save({
            ...v,
            title: v.title.trim(),
            duration: isDurationLocked ? item.duration : v.duration,
            active: isDurationLocked ? item.active : v.active,
          });
        }}
      >
        <Field label="Movie name">
          <input
            required
            className={control}
            value={v.title}
            onChange={(e) => set({ ...v, title: e.target.value })}
          />
        </Field>

        <Field label="Duration (minutes)">
          <div className="relative">
            <input
              required
              type="number"
              min={1}
              max={1440}
              readOnly={isDurationLocked}
              aria-describedby={isDurationLocked ? durationHintId : undefined}
              className={`${control} w-full ${
                isDurationLocked
                  ? "cursor-not-allowed bg-surface-muted pr-10 text-text-secondary"
                  : ""
              }`}
              value={isDurationLocked ? item.duration : v.duration}
              onChange={(e) => {
                if (!isDurationLocked) {
                  set({
                    ...v,
                    duration: Number(e.target.value),
                  });
                }
              }}
            />

            {isDurationLocked && (
              <Lock
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
            )}
          </div>
        </Field>

        {isDurationLocked && (
          <div
            id={durationHintId}
            className="flex items-start gap-2 rounded-control bg-surface-secondary p-3 text-xs text-text-secondary"
          >
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />

            <div className="space-y-1">
              <p className="font-medium text-text-primary">
                Duration and status are locked
              </p>

              <p>
                This movie has {activeShows.length} ongoing or upcoming{" "}
                {activeShows.length === 1 ? "show" : "shows"}. Changing its
                duration and active status could cause scheduling conflicts.
              </p>
            </div>
          </div>
        )}

        {(
          ["language", "genre", "certificate", "poster", "description"] as const
        ).map((k) => (
          <Field key={k} label={k}>
            <input
              className={control}
              value={v[k]}
              onChange={(e) => set({ ...v, [k]: e.target.value })}
            />
          </Field>
        ))}

        <label className={`flex items-center gap-2 text-sm ${isDurationLocked ? "cursor-not-allowed opacity-50" : ""}`}>
          <input
            type="checkbox"
            disabled={isDurationLocked}
            checked={isDurationLocked ? item.active : v.active}
            onChange={(e) => {
              if (!isDurationLocked) set({ ...v, active: e.target.checked });
            }}
          />
          Active
          {isDurationLocked && (
            <Lock size={13} className="text-text-muted" aria-hidden="true" />
          )}
        </label>

        <button type="submit" className={primary}>
          {isEditing ? "Save changes" : "Add movie"}
        </button>
      </form>
    </Modal>
  );
}
