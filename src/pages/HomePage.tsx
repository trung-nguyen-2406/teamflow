import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTasks, useCreateTask, useUpdateTask } from "../hooks/useTasks";
import { TaskForm } from "../components/tasks/TaskForm";
import TaskEditModal from "../components/tasks/TaskEditModal";
import type { Task } from "../types";

function isSameDayIso(iso?: string | null, d = new Date()) {
  if (!iso) return false;
  const a = new Date(iso);
  return a.getFullYear() === d.getFullYear() && a.getMonth() === d.getMonth() && a.getDate() === d.getDate();
}

function formatShortDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { data: tasks = [], isLoading, error } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Derived lists
  const today = useMemo(() => tasks.filter((t) => isSameDayIso(t.dueAt, new Date())), [tasks]);
  const upcoming = useMemo(
    () =>
      tasks
        .filter((t) => t.dueAt && !isSameDayIso(t.dueAt, new Date()))
        .sort((a, b) => new Date((a.dueAt as string)).getTime() - new Date((b.dueAt as string)).getTime())
        .slice(0, 6),
    [tasks]
  );

  const handleAddTask = (payload: Partial<Task>) => {
    createTask.mutate(payload, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const handleUpdate = (id: string, updates: Partial<Task>) => {
    updateTask.mutate({ id, updates });
  };

  

  //red
  const PAST_BG = "#332523"; // bright red pop
  const PAST_BORDER = "#BE524B";
  const PAST_TEXT = "#BE524B";

  return (
    <div
      className=" w-screen min-h-screen bg-bg text-neutral-50 overflow-x-hidden 
      py-16 md:py-16 px-40 sm:px-32 md:px-48 lg:px-64 xl:px-88 text-sm md:text-sm"
    >
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-xl md:text-2xl font-semibold mb-1">Welcome back 👋</h1>
        <p className="text-neutral-500 text-xs md:text-sm">
          Organize your tasks, check your progress, and manage your team.
        </p>
      </header>

      {/* Sections */}
      <div className="grid gap-8">
        {/* Quick actions */}
        <section>
          <h2 className="text-sm font-semibold text-neutral-600 mb-3">Quick actions</h2>
          <div className="flex flex-wrap justify-start gap-4">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="p-3 w-40 !transition-all rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 hover:!border-none text-left text-xs md:text-sm"
            >
              ➕ Add Task
            </button>
            <button
              onClick={() => navigate("/calendar")}
              className="p-3 w-40 !transition-all rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 hover:!border-none text-left text-xs md:text-sm"
            >
              📅 View Calendar
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="p-3 w-40 !transition-all rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 hover:!border-none text-left text-xs md:text-sm"
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => navigate("/team")}
              className="p-3 w-40 !transition-all rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 hover:!border-none text-left text-xs md:text-sm"
            >
              👥 Manage Teams
            </button>
          </div>
        </section>

        {/* Today */}
        <section>
          <h2 className="text-sm font-semibold text-neutral-600 mb-3">Today’s Tasks</h2>

          {isLoading && <div className="text-neutral-400 text-sm">Loading tasks...</div>}
          {error && <div className="text-red-400 text-sm">Error loading tasks.</div>}

          <ul className="space-y-2">
            {today.length === 0 && !isLoading && (
              <li className="p-3 border-border bg-neutral-800 rounded-md shadow-sm border text-xs md:text-sm italic text-neutral-500">
                You have no tasks scheduled for today - enjoy the calm!
              </li>
            )}

            {today.map((t) => (
              <li
                key={t.id}
                className="p-3 border-border bg-neutral-800 rounded-md shadow-sm border text-xs md:text-sm flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={t.status === "done"}
                    onChange={(e) => handleUpdate(t.id, { status: e.target.checked ? "done" : "todo" })}
                    className="accent-neutral-500"
                  />
                  <div className="min-w-0">
                    <div className={`truncate ${t.status === "done" ? "line-through text-neutral-400" : ""}`}>{t.title}</div>
                    <div className="text-xs text-neutral-400">{formatShortDate(t.dueAt)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => setEditingTask(t)} className="text-xs !bg-transparent text-neutral-500 hover:underline hover:text-neutral-50 !border-none !transition-all" title="Edit">
                    Edit
                  </button>
                  
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Upcoming */}
        <section>
          <h2 className="text-sm font-semibold text-neutral-600 mb-3">Upcoming Events</h2>
          <div className="space-y-2">
            {upcoming.length === 0 && !isLoading && (
              <div className="p-3 border-border bg-neutral-800 rounded-md shadow-sm border text-xs md:text-sm italic text-neutral-500">
                No upcoming deadlines - you're ahead!
              </div>
            )}

            {upcoming.map((t) => {
              const due = t.dueAt ? new Date(t.dueAt) : null;
              const isPast = due !== null && due.getTime() < Date.now() && t.status !== "done";
              const itemStyle: React.CSSProperties | undefined = isPast
                ? { backgroundColor: PAST_BG, borderColor: PAST_BORDER, color: PAST_TEXT }
                : undefined;

              return (
                <div
                  key={t.id}
                  className={`p-3 border rounded-md shadow-sm border-border text-xs md:text-sm flex items-center justify-between ${
                    t.status === "done" && !isPast ? "" : ""
                  }`}
                  style={itemStyle}
                >
                  <div className="min-w-0">
                    <div className={`truncate font-medium ${t.status === "done" ? "line-through text-neutral-500" : ""}`} style={isPast ? { color: PAST_TEXT } : undefined}>
                      {t.title}
                    </div>
                    <div className="text-xs" style={isPast ? { color: PAST_TEXT } : { color: "#636B74" }}>
                      {formatShortDate(t.dueAt)}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-xs" style={isPast ? { color: PAST_TEXT } : { color: "#636B74" } }>
                      {t.priority ?? ""}
                    </div>
                    <button onClick={() => setEditingTask(t)} style={isPast? {backgroundColor: PAST_BG} : {backgroundColor: "transparent"}} className="text-xs text-neutral-500 hover:underline hover:text-neutral-50 !border-none !transition-all" title="Edit">
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Create / Edit Form*/}
      {isCreateOpen && <TaskForm onSubmit={handleAddTask} onClose={() => setIsCreateOpen(false)} />}

      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onSubmit={(updates) => {
            handleUpdate(editingTask.id as string, updates);
            setEditingTask(null);
          }}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
};

export default HomePage;
