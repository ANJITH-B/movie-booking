import type { ReactNode } from "react";
export type Movie = {
  id: number;
  title: string;
  duration: number;
  language: string;
  genre: string;
  certificate: string;
  description: string;
  poster: string;
  active: boolean;
};
export type Theatre = {
  id: number;
  name: string;
  address: string;
  rows: number;
  cols: number;
  disabled: string[];
  active: boolean;
};
export type Show = {
  id: number;
  movieId: number;
  theatreId: number;
  date: string;
  time: string;
  status: "scheduled" | "cancelled";
};
export type Tab = "shows" | "theatres" | "movies";
export type Column<T> = { title: string; render: (row: T) => ReactNode };
export const control =
  "h-10 rounded-control border border-border bg-surface px-3 text-sm text-text-primary";
export const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";
export const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border bg-surface px-3 text-sm hover:bg-surface-hover disabled:opacity-40";
const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(new Date())
    .filter((p) => p.type !== "literal")
    .map((p) => [p.type, p.value])
    .reduce((a, [k, v]) => ({ ...a, [k]: v }), {} as Record<string, string>);
export function dateAt(offset = 0) {
  const p = today();
  const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day + offset));
  return d.toISOString().slice(0, 10);
}
