import { Skeleton } from "~/components/ui/skeleton";

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border-strong">
      <Skeleton shape="card" className="aspect-3/4 w-full rounded-t-xl rounded-b-none" />
      <div className="space-y-1.5 p-3">
        <Skeleton shape="text" className="w-4/5" />
        <Skeleton shape="text" className="w-2/5" />
      </div>
    </div>
  );
}
