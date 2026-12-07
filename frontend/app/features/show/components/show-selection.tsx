import { useState } from "react";
import { TheaterShowList } from "./theater-show-list";
import { EmptyState } from "~/components/common/empty-state";
import { groupShowsByTheater } from "../utils/show.utils";
import type { Show } from "../types/show.types";

interface ShowSelectionProps {
  date: string;
  shows: Show[];
  fetching: boolean;
}

export function ShowSelection({ date: _date, shows, fetching }: ShowSelectionProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const groups = groupShowsByTheater(shows);
  const selected = groups.flatMap((g) => g.shows).find((s) => s.id === selectedId);

  return (
    <section
      className="overflow-hidden md:rounded-xl md:border border-border bg-surface"
      aria-busy={fetching}
    >
      <div className="border-b border-border px-5 py-3">
        <h2 className="text-sm font-semibold">Available theaters</h2>
      </div>

      <div className="min-h-40 max-h-[calc(100vh-28rem)] md:max-h-[calc(100vh-30rem)] overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
        {groups.length ? (
          <div className="px-5 py-4">
            <TheaterShowList
              groups={groups}
              selectedId={selected?.id ?? null}
              onSelect={(id) => setSelectedId(id)}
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
