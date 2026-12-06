import { Outlet } from "react-router";

import { CustomerHeader } from "~/components/common/customer-header";

export default function CustomerLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <CustomerHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
