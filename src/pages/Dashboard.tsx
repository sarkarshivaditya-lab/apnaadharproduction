import { Outlet } from "react-router-dom";
import { DashboardHeader } from "./_components/dashboard-header.tsx";
import { DashboardSidebar } from "./_components/dashboard-sidebar.tsx";
import { FilterProvider } from "./_components/filter-context.tsx";

export default function Dashboard() {
  return (
    <FilterProvider>
      <div className="min-h-screen bg-background">
        <DashboardSidebar />
        <div className="pl-64">
          <DashboardHeader />
          <main className="px-8 py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </FilterProvider>
  );
}
