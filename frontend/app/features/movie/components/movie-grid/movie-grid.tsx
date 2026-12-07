import type { Movie } from "../../types/movie.types";
import { MovieCard, MovieCardSkeleton } from "../movie-card";
const grid =
  "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4";
export function MovieGrid({
  movies,
  onSelect,
}: {
  movies: Movie[];
  onSelect?: (id: number) => void;
}) {
  return (
    <div className={grid}>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onSelect={onSelect} />
      ))}
    </div>
  );
}
export function MovieGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={grid}>
      {Array.from({ length: count }, (_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}
