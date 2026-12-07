import { useSearchParams, useNavigate } from "react-router";
import { useMovies } from "~/features/movie/hooks/use-movies";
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
import { Pagination } from "~/components/common/pagination";

export default function Home() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const raw = Number(params.get("page") || 1);
  const page = Number.isSafeInteger(raw) && raw > 0 ? raw : 1;
  const values = {
    search: params.get("search") || "",
    language: params.get("language") || "",
    genre: params.get("genre") || "",
  };
  const query = useMovies({
    search: values.search.trim() || undefined,
    language: values.language || undefined,
    genre: values.genre || undefined,
    is_active: true,
    has_shows: true,
    page,
    limit: 12,
  });
  function change(values: FilterValues) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(values)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }
  return (
    <section className="space-y-6">
      {/* <div>
        <h1 className="text-2xl font-semibold">Now showing</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Find your next big-screen experience.
        </p>
      </div> */}
      <MovieFilters values={values} onChange={change} />
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">In Cinemas</h2>
        <p className="text-sm text-text-secondary">
          {query.isFetching
            ? "Loading movies…"
            : query.data
              ? `${query.data.total} movies in cinemas`
              : "Browse and book your seats."}
        </p>
      </div>
      <div aria-busy={query.isFetching} className="space-y-4">
        {query.isPending ? (
          <MovieGridSkeleton />
        ) : query.isError ? (
          <ErrorState
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : query.data.data.length ? (
          <MovieGrid
              movies={query.data.data}
              onSelect={(id) => navigate(`/movies/${id}/shows`)}
            />
        ) : (
          <EmptyState
            title="No movies found"
            description="Try changing your filters."
          />
        )}
        {query.data && (
          <Pagination
            page={page}
            totalPages={query.data.total_pages}
            disabled={query.isFetching}
            onChange={(p) =>
              setParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set("page", String(p));
                return next;
              })
            }
          />
        )}
      </div>
    </section>
  );
}
