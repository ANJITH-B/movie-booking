import { useCallback, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useInfiniteMovies } from "~/features/movie/hooks/use-infinite-movies";
import {
  MovieFilters,
  type FilterValues,
} from "~/features/movie/components/movie-filters";
import {
  MovieGrid,
  MovieGridSkeleton,
} from "~/features/movie/components/movie-grid";
import { EmptyState } from "~/components/common/empty-state";
import { ErrorState } from "~/components/common/error-state";

export default function Home() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const values = {
    search: params.get("search") || "",
    language: params.get("language") || "",
    genre: params.get("genre") || "",
  };

  const query = useInfiniteMovies({
    search: values.search.trim() || undefined,
    language: values.language || undefined,
    genre: values.genre || undefined,
    is_active: true,
    has_shows: true,
    limit: 12,
  });

  const movies = query.data?.pages.flatMap((p) => p.data) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;

  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(
    () => void query.fetchNextPage(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query.fetchNextPage],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && query.hasNextPage && !query.isFetchingNextPage)
          loadMore();
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [query.hasNextPage, query.isFetchingNextPage, loadMore]);

  function change(next: FilterValues) {
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(next)) {
          if (value) p.set(key, value);
          else p.delete(key);
        }
        return p;
      },
      { replace: true },
    );
  }

  return (
    <section className="space-y-6">
      <MovieFilters values={values} onChange={change} />
      <section
        aria-busy={query.isFetching}
        className="overflow-hidden rounded-xl border border-border bg-surface"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-sm font-semibold">In Cinemas</h2>
          {total > 0 && (
            <span className="text-xs text-text-secondary">{total} movies</span>
          )}
        </div>

        <div className="min-h-40 max-h-[calc(100vh-22rem)] overflow-y-auto p-5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
          {query.isPending ? (
            <MovieGridSkeleton />
          ) : query.isError ? (
            <ErrorState
              message={query.error.message}
              onRetry={() => void query.refetch()}
            />
          ) : movies.length ? (
            <>
              <MovieGrid
                movies={movies}
                onSelect={(id) => navigate(`/movies/${id}/shows`)}
              />
              {query.isFetchingNextPage && (
                <div className="mt-8">
                  <MovieGridSkeleton count={4} />
                </div>
              )}
              <div ref={sentinelRef} className="h-px" />
            </>
          ) : (
            <EmptyState
              title="No movies found"
              description="Try changing your filters."
            />
          )}
        </div>
      </section>
    </section>
  );
}
