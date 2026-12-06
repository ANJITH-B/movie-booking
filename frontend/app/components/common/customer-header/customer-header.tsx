import { Clapperboard } from "lucide-react";
import { Link } from "react-router";
export function CustomerHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2 font-semibold">
          <Clapperboard aria-hidden="true" />
          Cinema
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-4 text-sm"
        >
          <Link to="/" className="font-medium">
            Movies
          </Link>
          <span className="text-text-muted">My bookings (soon)</span>
        </nav>
      </div>
    </header>
  );
}
