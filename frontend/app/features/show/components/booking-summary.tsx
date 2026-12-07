import { Button } from "~/components/ui/button";
import type { Show } from "../types/show.types";
import { formatShowTime } from "../utils/show.utils";
export function BookingSummary({
  show,
  date,
  disabled,
  onContinue,
}: {
  show?: Show;
  date: string;
  disabled?: boolean;
  onContinue: () => void;
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface py-4">
      <div className="space-y-1">
        <p className="text-xs text-text-secondary">Selected show</p>
        <p className="font-medium">
          {show
            ? `${show.theater?.name ?? "Theater"} · ${formatShowTime(show.start_time)}`
            : "Select a showtime"}
        </p>
        {show && <p className="text-sm text-text-secondary">{date}</p>}
      </div>
      <Button disabled={!show || disabled} onClick={onContinue}>
        Select seats
      </Button>
    </section>
  );
}
