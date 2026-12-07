import { Outlet, NavLink } from "react-router";

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-surface-muted text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8 max-w-4xl">
          <NavLink to="/" className="text-lg font-bold tracking-tight">
            MovieBook
          </NavLink>
          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              `text-sm font-medium transition-interactive ${isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`
            }
          >
            My Bookings
          </NavLink>
        </div>
      </header>
      <main className="mx-auto md:py-8 sm:px-6 lg:px-8  max-w-4xl">
        <Outlet />
      </main>
    </div>
  );
}
