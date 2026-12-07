import type { TheaterShowGroup } from "../types/show.types";
import { ShowtimeButton } from "./showtime-button";
export function TheaterShowCard({
  group,
  selectedId,
  onSelect,
  disabled,
}: {
  group: TheaterShowGroup;
  selectedId: number | null;
  onSelect: (id: number) => void;
  disabled?: boolean;
}) {
  return (
    <article className="space-y-3 rounded-card border border-border px-3 py-3">
      <div className="space-y-0.5 pl-1">
        <h3 className="text-base font-semibold leading-snug">
          {group.theater.name}
        </h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          {group.theater.address}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {group.shows.map((show) => (
          <ShowtimeButton
            key={show.id}
            time={show.start_time}
            selected={selectedId === show.id}
            disabled={disabled}
            onSelect={() => onSelect(show.id)}
          />
        ))}
      </div>
    </article>
  );
}
