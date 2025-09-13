import type { Task } from "../../types";

const shortDate = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

export default function TeamCalendar({ tasks }: { tasks: Task[] }) {
  // create next 7 days
  const start = new Date();
  start.setHours(0,0,0,0);
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });

  const tasksByDay = new Map<string, Task[]>();
  for (const t of tasks) {
    if (!t.dueAt) continue;
    const key = new Date(t.dueAt).toDateString();
    tasksByDay.set(key, [...(tasksByDay.get(key)||[]), t]);
  }

  return (
    <div className="rounded-md border border-border bg-neutral-900 p-3">
      <div className="flex gap-3 overflow-x-auto pb-2">
        {days.map((d) => {
          const key = d.toDateString();
          const items = tasksByDay.get(key) ?? [];
          return (
            <div key={key} className="min-w-[160px] p-2 rounded-md bg-neutral-800 border border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold">{shortDate(d)}</div>
                <div className="text-xs text-neutral-400">{items.length} events</div>
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {items.length === 0 && <div className="text-xs text-neutral-500 italic">No events</div>}
                {items.map((t) => (
                  <div key={t.id} className="text-xs p-1 rounded-md bg-neutral-900 border border-border truncate">
                    {t.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
