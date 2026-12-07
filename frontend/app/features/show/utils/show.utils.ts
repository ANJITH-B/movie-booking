import type { Show, TheaterShowGroup } from "../types/show.types";

export function groupShowsByTheater(shows: Show[]): TheaterShowGroup[] {
  const groups = new Map<number, TheaterShowGroup>();
  for (const show of shows) {
    const theater = show.theater;
    if (!theater || !theater.is_active || show.status !== "scheduled" || show.movie?.is_active === false) continue;
    const existing = groups.get(theater.id);
    if (existing) existing.shows.push(show);
    else groups.set(theater.id, { theater, shows: [show] });
  }
  return Array.from(groups.values()).map((group) => ({
    ...group,
    shows: [...group.shows].sort((a, b) => a.show_date.localeCompare(b.show_date) || a.start_time.localeCompare(b.start_time)),
  }));
}

export function formatShowTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return time;
  return `${String(hours % 12 || 12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

export function getShowDate(date: string): string {
  return date.slice(0, 10);
}

export function getBookingToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
