import { useEffect, useRef } from "react";
import { ChevronRight, Clock, Film } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";
import type { Movie } from "../../types/movie.types";

function MovieListItem({
  movie,
  onSelect,
}: {
  movie: Movie;
  onSelect: (id: number) => void;
}) {
  const hours = Math.floor(movie.duration_minutes / 60);
  const mins = movie.duration_minutes % 60;
  const meta = [movie.certificate, movie.language, movie.genre]
    .filter(Boolean)
    .join(" · ");

  return (
    <button
      type="button"
      onClick={() => onSelect(movie.id)}
      className="flex w-full items-center gap-4 px-5 py-4 text-left transition-interactive hover:bg-surface-hover"
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Film className="size-5 text-text-secondary" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{movie.title}</p>
        {meta && (
          <p className="mt-0.5 truncate text-xs text-text-secondary">{meta}</p>
        )}
        <p className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
          <Clock className="size-3 shrink-0" />
          {hours}h {mins}m
        </p>
      </div>

      <ChevronRight className="size-4 shrink-0 text-text-secondary" />
    </button>
  );
}

function MovieListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <Skeleton className="size-14 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skeleton shape="text" className="w-2/3" />
        <Skeleton shape="text" className="w-1/2" />
        <Skeleton shape="text" className="w-1/4" />
      </div>
    </div>
  );
}

export function MovieList({
  movies,
  total,
  isFetchingMore,
  hasMore,
  onLoadMore,
  onSelect,
}: {
  movies: Movie[];
  total: number;
  isFetchingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onSelect: (id: number) => void;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isFetchingMore) onLoadMore();
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, isFetchingMore, onLoadMore]);

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 className="text-sm font-semibold">In Cinemas</h2>
        <span className="text-xs text-text-secondary">{total} movies</span>
      </div>

      <div className="max-h-[calc(100vh-22rem)] divide-y divide-border overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
        {movies.map((movie) => (
          <MovieListItem key={movie.id} movie={movie} onSelect={onSelect} />
        ))}
        {isFetchingMore &&
          [0, 1, 2].map((i) => <MovieListItemSkeleton key={i} />)}
        <div ref={sentinelRef} className="h-px" />
      </div>
    </section>
  );
}

export function MovieListSkeleton() {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <Skeleton shape="text" className="w-24" />
        <Skeleton shape="text" className="w-16" />
      </div>
      <div className="divide-y divide-border">
        {[0, 1, 2, 3, 4].map((i) => (
          <MovieListItemSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}
