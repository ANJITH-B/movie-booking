import { useState } from "react";
import { TheaterShowList } from "./theater-show-list";
import { EmptyState } from "~/components/common/empty-state";
import { groupShowsByTheater } from "../utils/show.utils";
import type { Show } from "../types/show.types";

interface ShowSelectionProps {
  date: string;
  shows: Show[];
  fetching: boolean;
  onBook: (show: Show, theaterShows: Show[]) => void;
}

export function ShowSelection({ date: _date, shows, fetching, onBook }: ShowSelectionProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const groups = groupShowsByTheater(shows);
  const allShows = groups.flatMap((g) => g.shows);
  const selected = allShows.find((s) => s.id === selectedId);

  function handleSelect(id: number) {
    setSelectedId(id);
    const show = allShows.find((s) => s.id === id);
    if (show) {
      const theaterShows = groups.find((g) => g.theater.id === show.theater_id)?.shows ?? [];
      onBook(show, theaterShows);
    }
  }

  return (
    <section
      className="overflow-hidden md:rounded-xl md:border border-border bg-surface"
      aria-busy={fetching}
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 className="text-sm font-semibold">Available theaters</h2>
        {groups.length > 0 && (
          <span className="text-xs text-text-secondary">{groups.length} {groups.length === 1 ? "theater" : "theaters"}</span>
        )}
      </div>

      <div className="min-h-40 max-h-[calc(100vh-28rem)] md:max-h-[calc(100vh-30rem)] overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
        {groups.length ? (
          <div className="px-5 py-4">
            <TheaterShowList
              groups={groups}
              selectedId={selected?.id ?? null}
              onSelect={handleSelect}
              disabled={fetching}
            />
          </div>
        ) : (
          <div className="p-4">
            <EmptyState title="No shows available" description="Try another date." />
          </div>
        )}
      </div>
    </section>
  );
}
