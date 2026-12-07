import { Skeleton } from "~/components/ui/skeleton";
export function bookingDates(today: string, count = 7): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
}
export function DateSelector({
  dates,
  value,
  onChange,
  availableDates,
}: {
  dates: string[];
  value: string;
  availableDates: ReadonlySet<string>;
  onChange: (date: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Booking date"
        className="grid grid-cols-7 gap-1.5 md:gap-4 md:p-1"
      >
        {dates.map((date) => {
          const d = new Date(`${date}T00:00:00Z`);
          const disabled = !availableDates.has(date);
          const selected = !disabled && date === value;
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={d.toLocaleDateString("en-IN", {
                dateStyle: "full",
                timeZone: "UTC",
              })}
              onClick={() => onChange(date)}
              className={`flex w-full flex-col items-center gap-0 md:gap-1 rounded-control border p-2 md:p-3 transition-interactive ${disabled ? "cursor-not-allowed border-border bg-surface-muted opacity-50" : selected ? "border-selected bg-accent-subtle" : "border-border-strong bg-surface hover:bg-surface-hover"}`}
            >
              <span className="text-xs text-text-secondary">
                {d.toLocaleDateString("en-IN", {
                  weekday: "short",
                  timeZone: "UTC",
                })}
              </span>
              <span className="text-lg font-semibold">{d.getUTCDate()}</span>
              <span className="text-xs text-text-secondary hidden md:block">
                {d.toLocaleDateString("en-IN", {
                  month: "short",
                  timeZone: "UTC",
                })}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="hidden md:block">
        <div className="flex items-center gap-4 px-1 ">
          {(
            [
              { color: "bg-primary", label: "Selected" },
              {
                color: "bg-surface-muted border border-border",
                label: "Available",
              },
              {
                color: "bg-surface-muted border border-border opacity-40",
                label: "Unavailable",
              },
            ] as const
          ).map(({ color, label }) => (
            <span
              key={label}
              className="flex items-center gap-1.5 text-xs text-text-secondary "
            >
              <span className={`inline-block size-2.5 rounded-full ${color}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
export function DateSelectorSkeleton() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1.5 md:gap-4 md:p-1">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-control md:h-20" />
        ))}
      </div>
      {/* Legend placeholder */}
      <div className="hidden md:flex items-center gap-4 px-1">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} shape="text" className="w-16" />
        ))}
      </div>
    </div>
  );
}
