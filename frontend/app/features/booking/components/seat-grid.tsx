import type { SeatLayout } from "../types/booking.types";
const ScreenSVG = () => (
  <svg
    viewBox="0 0 677 97"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="mb-6 w-full max-w-lg mx-auto"
    aria-hidden="true"
  >
    <path
      d="M43.4091 11H633.601L677 97H0L43.4091 11Z"
      fill="url(#screen-grad)"
    />
    <rect x="45" width="588" height="4" fill="#FF5050" />
    <text
      x="338.5"
      y="72"
      textAnchor="middle"
      fontSize="11"
      fill="#9ca3af"
      letterSpacing="4"
      fontFamily="sans-serif"
    >
      SCREEN
    </text>
    <defs>
      <linearGradient
        id="screen-grad"
        x1="338.5"
        y1="11"
        x2="338.5"
        y2="97"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#D9D9D9" stopOpacity="0.68" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);
export function SeatGrid({
  layout,
  selected,
  onToggle,
  disabled,
}: {
  layout: SeatLayout;
  selected: number[];
  onToggle: (id: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="overflow-auto py-2">
      <ScreenSVG />
      <div
        className="mx-auto grid w-max gap-2"
        style={{
          gridTemplateColumns: `repeat(${layout.col_count}, minmax(40px, 1fr))`,
        }}
      >
        {layout.seats.map((s) => {
          const id = s.show_seat_id;
          const active = id !== undefined && selected.includes(id);
          return s.is_disabled || s.status === "disabled" ? (
            <span
              key={s.seat_id}
              style={{ gridRow: s.row_index, gridColumn: s.col_index }}
              aria-hidden="true"
            />
          ) : (
            <button
              key={s.seat_id}
              type="button"
              style={{ gridRow: s.row_index, gridColumn: s.col_index }}
              disabled={
                disabled ||
                !layout.bookable ||
                s.status !== "available" ||
                id === undefined
              }
              aria-label={`${s.label ?? s.seat_id}, ${active ? "selected" : s.status}`}
              aria-pressed={active}
              onClick={() => id !== undefined && onToggle(id)}
              className={`h-10 min-w-10 rounded-sm border text-xs ${active ? "border-border-selected bg-accent-subtle" : s.status === "booked" ? "border-border bg-surface-muted text-text-disabled" : s.status === "held" ? "border-border bg-warning-bg text-warning-text" : "border-border-strong bg-surface hover:bg-surface-hover"} disabled:cursor-not-allowed`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
      <div className="mt-8 flex items-center justify-center gap-4">
        {(
          [
            { color: "bg-accent-subtle border border-border-selected", label: "Selected" },
            { color: "bg-surface border border-border-strong", label: "Available" },
            { color: "bg-warning-bg border border-border", label: "Held" },
            { color: "bg-surface-muted border border-border opacity-40", label: "Booked" },
          ] as const
        ).map(({ color, label }) => (
          <span key={label} className="flex items-center gap-1.5 text-xs text-text-secondary">
            <span className={`inline-block size-2.5 rounded-full ${color}`} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
