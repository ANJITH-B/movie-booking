import { Search, X, Check } from "lucide-react";

export type FilterValues = { search: string; language: string; genre: string };

const GENRES = ["Drama", "Comedy", "Thriller", "Sc-Fi"];
const LANGUAGES = ["English", "Malayalam", "Hindi", "Tamil"];

export function MovieFilters({
  values,
  onChange,
}: {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}) {
  const hasFilters = values.search || values.language || values.genre;

  return (
    <div className="bg-surface rounded-xl border border-border shadow-card overflow-hidden">
      {/* Search row */}
      <div className="flex items-center gap-3 px-4 py-3 h-16">
        <Search className="size-4 shrink-0 text-text-secondary" />
        <input
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none"
          value={values.search}
          onChange={(e) => onChange({ ...values, search: e.target.value })}
          placeholder="Search movies"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange({ search: "", language: "", genre: "" })}
            className="flex items-center gap-1.5 shrink-0 text-sm text-text-secondary bg-surface-secondary hover:bg-surface-active transition-interactive rounded-lg px-3 py-1.5"
          >
            <X className="size-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Filters row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-border">
        {/* Genres */}
        <div className="p-4 space-y-3">
          <p className="text-[11px] font-medium text-text-secondary uppercase tracking-wide">
            Genres
          </p>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => {
              const active = values.genre === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    onChange({ ...values, genre: active ? "" : g })
                  }
                  className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-xl border transition-interactive ${
                    active
                      ? "bg-accent-subtle border-border-selected text-success-text"
                      : "bg-surface-secondary border-border text-text-primary hover:bg-surface-hover"
                  }`}
                >
                  {active && <X className="size-3" />}
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        {/* Languages */}
        <div className="p-4 space-y-3">
          <p className="text-[11px] font-medium text-text-secondary uppercase tracking-wide">
            Top Languages
          </p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((l) => {
              const active = values.language === l;
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() =>
                    onChange({ ...values, language: active ? "" : l })
                  }
                  className={`flex items-center gap-1.5  text-xs px-2.5 py-1 rounded-xl border transition-interactive ${
                    active
                      ? "bg-accent-subtle border-border-selected text-success-text"
                      : "bg-surface-secondary border-border text-text-primary hover:bg-surface-hover"
                  }`}
                >
                  {active && <Check className="size-3" />}
                  {l}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
