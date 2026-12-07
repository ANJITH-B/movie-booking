import { apiClient } from "~/lib/api/client";
import type { Movie, Theatre, Show } from "./shared";
type Page<T> = { data: T[]; total_pages: number };
type MovieDto = {
  id: number;
  title: string;
  duration_minutes: number;
  language: string;
  genre: string;
  certificate: string;
  description: string;
  poster_url: string;
  is_active: boolean;
};
type TheatreDto = {
  id: number;
  name: string;
  address: string;
  row_count: number;
  col_count: number;
  is_active: boolean;
};
type ShowDto = {
  id: number;
  movie_id: number;
  theater_id: number;
  show_date: string;
  start_time: string;
  status: Show["status"];
};
type Layout = {
  seats: { row_index: number; col_index: number; is_disabled: boolean }[];
};
async function all<T>(path: string, signal: AbortSignal) {
  const rows: T[] = [];
  let page = 1;
  while (true) {
    const { data } = await apiClient.get<Page<T>>(path, {
      params: { page, limit: 100 },
      signal,
    });
    rows.push(...data.data);
    if (page >= data.total_pages) return rows;
    page++;
  }
}
export async function loadAdmin({ signal }: { signal: AbortSignal }) {
  const [ms, ts, ss] = await Promise.all([
    all<MovieDto>("/movies", signal),
    apiClient.get<TheatreDto[]>("/theaters", { signal }),
    all<ShowDto>("/shows", signal),
  ]);
  const movies: Movie[] = ms.map((m) => ({
    id: m.id,
    title: m.title,
    duration: m.duration_minutes,
    language: m.language,
    genre: m.genre,
    certificate: m.certificate,
    description: m.description,
    poster: m.poster_url,
    active: m.is_active,
  }));
  const theatres: Theatre[] = await Promise.all(
    ts.data.map(async (t) => {
      const { data } = await apiClient.get<Layout>(`/theaters/${t.id}/layout`, {
        signal,
      });
      return {
        id: t.id,
        name: t.name,
        address: t.address,
        rows: t.row_count,
        cols: t.col_count,
        active: t.is_active,
        disabled: data.seats
          .filter((s) => s.is_disabled)
          .map((s) => `${s.row_index}:${s.col_index}`),
      };
    }),
  );
  const shows: Show[] = ss.map((s) => ({
    id: s.id,
    movieId: s.movie_id,
    theatreId: s.theater_id,
    date: s.show_date.slice(0, 10),
    time: s.start_time.slice(0, 5),
    status: s.status,
  }));
  return { movies, theatres, shows };
}
export async function saveMovie(m: Movie) {
  const body = {
    title: m.title,
    duration_minutes: m.duration,
    language: m.language,
    genre: m.genre,
    certificate: m.certificate,
    description: m.description,
    poster_url: m.poster,
    is_active: m.active,
  };
  return m.id
    ? apiClient.patch(`/movies/${m.id}`, body)
    : apiClient.post("/movies", body);
}
export async function saveTheatre(t: Theatre, old?: Theatre) {
  const disabled_cells = t.disabled.map((k) => {
    const [row_index, col_index] = k.split(":").map(Number);
    return { row_index, col_index };
  });
  if (!t.id) {
    const { data } = await apiClient.post<TheatreDto>("/theaters", {
      name: t.name,
      address: t.address,
      row_count: t.rows,
      col_count: t.cols,
      disabled_cells,
    });
    if (!t.active)
      await apiClient.patch(`/theaters/${data.id}`, { is_active: false });
    return;
  }
  if (!old) throw new Error("Theatre data missing; refresh and retry.");
  if ([...old.disabled].sort().join(",") !== [...t.disabled].sort().join(","))
    await apiClient.put(`/theaters/${t.id}/layout`, { disabled_cells });
  await apiClient.patch(`/theaters/${t.id}`, {
    name: t.name,
    address: t.address,
    is_active: t.active,
  });
}
export async function saveShow(s: Show) {
  const body = { show_date: s.date, start_time: s.time };
  return s.id
    ? apiClient.patch(`/shows/${s.id}`, body)
    : apiClient.post("/shows", {
        ...body,
        movie_id: s.movieId,
        theater_id: s.theatreId,
      });
}
export async function cancelShow(id: number) {
  return apiClient.patch(`/shows/${id}`, { status: "cancelled" });
}

export async function getShowBookedCount(id: number): Promise<number> {
  const { data } = await apiClient.get<{ seats: { status: string }[] }>(
    `/shows/${id}/seats`,
  );
  return data.seats.filter((s) => s.status === "booked").length;
}
