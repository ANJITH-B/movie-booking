import type { Movie } from "../../types/movie.types";
import { MoviePoster } from "../movie-poster";

export function MovieCard({
  movie,
  onSelect,
}: {
  movie: Movie;
  onSelect?: (id: number) => void;
}) {
  const meta = [movie.certificate, movie.language].filter(Boolean).join(" | ");

  return (
    <article
      className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border transition-transform duration-200 ${onSelect ? "cursor-pointer hover:scale-[1.02]" : ""}`}
      onClick={() => onSelect?.(movie.id)}
    >
      <div className="overflow-hidden rounded-t-xl">
        <MoviePoster src={movie.poster_url} title={movie.title} />
      </div>
      <div className="space-y-0.5 p-3">
        <h2 className="line-clamp-2 text-sm font-semibold leading-snug">
          {movie.title}
        </h2>
        {meta && (
          <p className="text-xs text-text-secondary">{meta}</p>
        )}
      </div>
    </article>
  );
}
