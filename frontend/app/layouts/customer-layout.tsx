import { Outlet } from "react-router";

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-surface-muted text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <span className="text-lg font-bold tracking-tight">MovieBook</span>
        </div>
      </header>
      <main className="mx-auto px- md:py-8 sm:px-6 lg:px-8  max-w-4xl">
        <Outlet />
      </main>
    </div>
  );
}
