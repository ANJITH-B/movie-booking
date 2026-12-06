import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { Button } from "~/components/ui/button";
export type FilterValues = { search: string; language: string; genre: string };
export function MovieFilters({
  values,
  onChange,
}: {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}) {
  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={(e) => e.preventDefault()}
    >
      <label className="space-y-1 text-sm">
        Search
        <Input
          value={values.search}
          onChange={(e) => onChange({ ...values, search: e.target.value })}
          placeholder="Search movies"
        />
      </label>
      <label className="space-y-1 text-sm">
        Language
        <Select
          value={values.language}
          onChange={(e) => onChange({ ...values, language: e.target.value })}
        >
          <option value="">All languages</option>
          {Array.from(
            new Set(
              [
                "Malayalam",
                "English",
                "Hindi",
                "Tamil",
                values.language,
              ].filter(Boolean),
            ),
          ).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Select>
      </label>
      <label className="space-y-1 text-sm">
        Genre
        <Select
          value={values.genre}
          onChange={(e) => onChange({ ...values, genre: e.target.value })}
        >
          <option value="">All genres</option>
          {Array.from(
            new Set(
              ["Drama", "Sci-Fi", "Thriller", "Comedy", values.genre].filter(
                Boolean,
              ),
            ),
          ).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Select>
      </label>
      <div className="self-end">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => onChange({ search: "", language: "", genre: "" })}
        >
          Clear filters
        </Button>
      </div>
    </form>
  );
}
