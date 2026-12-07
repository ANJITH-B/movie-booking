import { Clock, Film } from "lucide-react";
import type { Movie } from "../../types/movie.types";

export function MovieMiniCard({ movie }: { movie: Movie }) {
  return (
    <div className="flex overflow-hidden rounded-xl border border-border bg-surface">
      <div className="hidden sm:flex w-16 md:w-20 shrink-0 items-center justify-center bg-surface-muted">
        {movie.poster_url ? (
          <img src={movie.poster_url} alt={movie.title} className="size-full object-cover" />
        ) : (
          <Film className="size-5 text-text-secondary" />
        )}
      </div>
      <div className="min-w-0 px-3 py-2.5 sm:px-4 sm:py-3">
        <p className="truncate text-sm font-semibold sm:text-base">{movie.title}</p>
        <p className="mt-0.5 truncate text-xs text-text-secondary">
          {[movie.certificate, movie.language, movie.genre].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
          <Clock className="size-3" />
          {Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m
        </p>
      </div>
    </div>
  );
}
