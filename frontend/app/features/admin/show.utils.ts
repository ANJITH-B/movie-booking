export type ShowDisplayStatus =
  | "scheduled"
  | "ongoing"
  | "completed"
  | "cancelled";

export function getShowDisplayStatus(
  show: {
    date: string;
    time: string;
    status: "scheduled" | "cancelled";
  },
  duration: number,
  now = Date.now(),
): ShowDisplayStatus {
  if (show.status === "cancelled") {
    return "cancelled";
  }

  const startTime = new Date(
    `${show.date.slice(0, 10)}T${show.time.slice(0, 5)}:00+05:30`,
  ).getTime();

  const endTime = startTime + duration * 60_000;

  if (now >= endTime) {
    return "completed";
  }

  if (now >= startTime) {
    return "ongoing";
  }

  return "scheduled";
}
