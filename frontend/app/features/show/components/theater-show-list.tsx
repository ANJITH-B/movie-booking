import type { TheaterShowGroup } from "../types/show.types";
import { TheaterShowCard } from "./theater-show-card";
import { Skeleton } from "~/components/ui/skeleton";
export function TheaterShowList({
  groups,
  selectedId,
  onSelect,
  disabled,
}: {
  groups: TheaterShowGroup[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <TheaterShowCard
          key={group.theater.id}
          group={group}
          selectedId={selectedId}
          onSelect={onSelect}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

export function TheaterShowListSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="space-y-3 rounded-card border border-border p-4"
        >
          <Skeleton className="h-5 w-40" />
          <Skeleton shape="text" className="w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-control-md w-24" />
            <Skeleton className="h-control-md w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
