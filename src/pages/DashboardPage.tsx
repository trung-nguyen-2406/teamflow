import React from "react";
import { useTasks } from "../hooks/useTasks";
import Dashboard from "../components/dashboard/Dashboard";

export const DashboardPage: React.FC = () => {
  const { data: tasks = [], isLoading, error } = useTasks();

  return (
    <div className="w-screen min-h-screen bg-bg text-neutral-50 py-16 px-8 sm:px-12 lg:px-24">
      <div className="max-w-[1200px] mx-auto">
        {isLoading && <div className="text-neutral-400">Loading dashboard...</div>}
        {error && <div className="text-red-400">Failed to load tasks — check your API.</div>}
        {!isLoading && !error && <Dashboard tasks={tasks} />}
      </div>
    </div>
  );
};

export default DashboardPage;
