import { formatShowTime } from "../utils/show.utils";
export function ShowtimeButton({
  time,
  selected,
  onSelect,
  disabled,
}: {
  time: string;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      className={`rounded-control border px-3 py-2 text-xs font-medium transition-interactive disabled:opacity-50 ${selected ? "border-selected bg-accent-subtle text-text-primary" : "border-border-strong bg-surface hover:bg-surface-hover"}`}
    >
      {formatShowTime(time)}
    </button>
  );
}
