import type { Movie } from "../../types/movie.types";
import { MoviePoster } from "../movie-poster";
import { Badge } from "~/components/ui/badge";
import { Skeleton } from "~/components/ui/skeleton";
export function MovieDetails({ movie }: { movie: Movie }) {
  return (
    <section className="flex items-start gap-4 sm:gap-6">
      <div className="w-16 shrink-0 overflow-hidden rounded-lg sm:w-20">
        <MoviePoster src={movie.poster_url} title={movie.title} />
      </div>
      <div className="min-w-0 space-y-2">
        <h1 className="text-lg font-semibold">{movie.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          {movie.certificate && <Badge>{movie.certificate}</Badge>}
          {[
            movie.language,
            movie.genre,
            `${Math.floor(movie.duration_minutes / 60)}h ${movie.duration_minutes % 60}m`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </div>
        <p className="text-sm text-text-secondary">{movie.description}</p>
      </div>
    </section>
  );
}
export function MovieDetailsSkeleton() {
  return (
    <div className="flex gap-4">
      <Skeleton shape="card" className="aspect-2/3 w-20 rounded-xl sm:w-28" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton shape="text" className="w-1/2" />
        <Skeleton shape="text" fullWidth />
        <Skeleton shape="text" fullWidth />
      </div>
    </div>
  );
}
