import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List } from "lucide-react";
import { useTasks, useUpdateTask, useCreateTask } from "../../hooks/useTasks";
import { getTagColor, lightenColor } from "../tasks/TaskList";
import type { Task } from "../../types";
import { Plus } from "lucide-react";
import { TaskForm } from "../tasks/TaskForm";

/*
 helpers
 */
function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}
function daysInMonth(d: Date) {
  return endOfMonth(d).getDate();
}
function cloneDate(d: Date) {
  return new Date(d.getTime());
}
function formatMonthYear(d: Date) {
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}
function isoAt(d: Date, hour = 8) {
  const copy = new Date(d);
  copy.setHours(hour, 0, 0, 0);
  return copy.toISOString();
}
function sameDay(a?: string | null, b?: Date) {
  if (!a || !b) return false;
  const A = new Date(a);
  return A.getFullYear() === b.getFullYear() && A.getMonth() === b.getMonth() && A.getDate() === b.getDate();
}

function sameHour(a?: Date, b?: Date) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate() &&
    a.getHours() === b.getHours()
  );
}

export const CalendarView: React.FC = () => {
  const { data: tasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const handleSubmit = (task: Partial<Task>) => {
      createTask.mutate(task);
    };

  const [mode, setMode] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState<Date>(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      if (t.dueAt) {
        const key = new Date(t.dueAt).toDateString();
        map.set(key, [...(map.get(key) || []), t]);
      }
    }
    return map;
  }, [tasks]);

  const unscheduled = useMemo(() => tasks.filter((t) => !t.dueAt && !t.startAt), [tasks]);

  // month grid data
  const monthStart = useMemo(() => startOfMonth(cursor), [cursor]);
  const monthDays = useMemo(() => {
    const first = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1);
    const dayOfWeek = first.getDay(); // 0=Sun..6
    const total = daysInMonth(monthStart);
    const cells: (null | number)[] = [];
    // show leading blanks so first day aligns
    for (let i = 0; i < dayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= total; day++) cells.push(day);
    // pad trailing to full weeks
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [monthStart]);

  // week grid data - week starting from selectedDate's Sunday
  const weekStart = useMemo(() => {
    const s = cloneDate(selectedDate);
    s.setDate(s.getDate() - s.getDay()); // go back to Sunday
    s.setHours(0, 0, 0, 0);
    return s;
  }, [selectedDate]);
  

  const goToday = () => {
    const now = new Date();
    setCursor(startOfMonth(now));
    setSelectedDate(now);
  };
  const prev = () => {
    if (mode === "month") {
      setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1));
    } else {
      setSelectedDate((s) => {
        const next = cloneDate(s);
        next.setDate(s.getDate() - 7);
        return next;
      });
    }
  };
  const next = () => {
    if (mode === "month") {
      setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1));
    } else {
      setSelectedDate((s) => {
        const next = cloneDate(s);
        next.setDate(s.getDate() + 7);
        return next;
      });
    }
  };

  /**
   * Drag & drop
   * - drag from unscheduled: dataTransfer = taskId
   * - drop on a day cell (month mode) -> set dueAt to day at 08:00
   * - drop on a hour slot (week mode) -> set dueAt/startAt to that datetime
   */
  const onDragStartTask = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  // generic drop handler to be attached with access to event
  const onDropFromEvent = (e: React.DragEvent, day: Date, hour?: number) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!id) return;
    const dt = hour !== undefined ? isoAt(day, hour) : isoAt(day, 8);
    updateTask.mutate({ id, updates: { dueAt: dt, startAt: dt } });
  };

  const allowDrop = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // helpers to render small event chips in month cell
  const renderMonthCellEvents = (d: Date) => {
    const key = d.toDateString();
    const items = tasksByDate.get(key) ?? [];
    if (items.length === 0) return null;
    // show up to 2 items then +N
    const show = items.slice(0, 2);
    return (
      <div className="mt-1 space-y-1 relative">
        {show.map((t) => (
          <div key={t.id} className="relative truncate rounded px-1 py-0.5 text-xs bg-neutral-800 border border-border">
            {t.tags && t.tags.length > 0 && (
              <div className="absolute top-0 left-0 h-full w-1 flex flex-col rounded-l-md overflow-hidden">
                {t.tags.map((tag, i) => {
                  const color = getTagColor(tag);
                  const lightColor = lightenColor(color, 40);
                  return (
                    <div key={i} style={{ backgroundColor: lightColor, flexGrow: 1 }} title={tag}></div>
                  )
                })}
              </div>
            )}
            <span className="truncate">{t.title}</span>
          </div>
        ))}
        {items.length > 2 && <div className="text-xs text-neutral-400">+{items.length - 2} more</div>}
      </div>
    );
  };

  // render week grid (simple hourly rows)
  const hours = Array.from({ length: 24 }, (_, i) => 0 + i); // 0am - 23pm

  return (
    
    <div className="min-w-screen  min-h-screen bg-bg text-neutral-50 py-10 px-12 sm:px-20 lg:px-24 text-sm">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold">Calendar</h1>
      </header>
      {/* header / controls */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setMode("month")} className={`text-neutral-500  px-3 py-1 rounded !border-none hover:!border-none focus:!outline-none ${mode === "month" ? "underline !text-neutral-50" : "bg-transparent"} text-xs !transition-all`}>Month</button>
          <button onClick={() => setMode("week")} className={`text-neutral-500 px-3 py-1 rounded !border-none hover:!border-none focus:!outline-none ${mode === "week" ? "underline !text-neutral-50" : "bg-transparent"} text-xs !transition-all`}>Week</button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={prev} className="!p-2 !border-none text-neutral-500 hover:text-neutral-50 !transition-colors"><ChevronLeft size={16} /></button>
          <div className=" text-sm font-semibold">{mode === "month" ? formatMonthYear(cursor) : `${weekStart.toLocaleDateString()} — ${new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6).toLocaleDateString()}`}</div>
          <button onClick={next} className="!p-2 !border-none text-neutral-500 hover:text-neutral-50 !transition-colors"><ChevronRight size={16} /></button>
          <button onClick={goToday} className="!px-3 !py-1 !rounded !border !border-none !bg-bg hover:!underline !text-sm text-neutral-500 hover:!text-neutral-50 !transition-colors">Today</button>
        </div>
      </div>

      {/* main layout: calendar + right panels */}
      <div className="flex gap-6 min-w-256">
        {/* calendar area */}
        <div className="flex-1">
          {/* Month Mode */}
          {mode === "month" && (
            <div className="bg-neutral-900 border border-border rounded-md overflow-hidden">
              {/* week day header */}
              <div className="grid grid-cols-7 gap-0 border-b border-border">
                {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
                  <div key={d} className="p-2 text-xs text-neutral-400 border-r border-border last:border-r-0">{d}</div>
                ))}
              </div>

              {/* month grid */}
              <div className="grid grid-cols-7 gap-0 p-3">
                {monthDays.map((day, idx) => {
                  const inMonth = day !== null;
                  const cellDate = inMonth ? new Date(cursor.getFullYear(), cursor.getMonth(), day as number) : null;
                  const isSelected = cellDate ? sameDay(cellDate.toISOString(), selectedDate) : false;
                  return (
                    <div
                      key={idx}
                      onDragOver={allowDrop}
                      onDrop={(e) => {
                        if (!cellDate) return;
                        onDropFromEvent(e, cellDate, undefined);
                        setSelectedDate(cellDate);
                      }}
                      onClick={() => cellDate && setSelectedDate(cellDate)}

                      className={`min-h-[96px] p-2 border border-border rounded-sm ${inMonth ? "" : "bg-neutral-950/40"} ${isSelected ? "ring-1 ring-neutral-100" : ""}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="text-xs font-medium">{inMonth ? day : ""}</div>
                        <div className="text-xs text-neutral-400">{cellDate ? (tasksByDate.get(cellDate.toDateString())?.length || "") : ""}</div>
                      </div>

                      {cellDate && renderMonthCellEvents(cellDate)}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Week Mode */}
          {mode === "week" && (
            <div className="bg-neutral-900 border border-border rounded-md overflow-hidden">
              <div className="flex border-b border-border">
                {/* time column */}
                <div className="w-16 border-r border-border p-2 text-xs text-neutral-400">Time</div>
                {/* 7 day columns */}
                <div className="flex-1 grid grid-cols-7">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const day = new Date(weekStart);
                    day.setDate(weekStart.getDate() + i);
                    return <div key={i} className="p-2 text-xs text-neutral-400 border-r border-border last:border-r-0">{day.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>;
                  })}
                </div>
              </div>

              <div className="flex">
                <div className="w-16 border-r border-border">
                  {hours.map((h) => (
                    <div key={h} className="h-14 flex items-center justify-center text-xs text-neutral-400 border-b border-border">{`${h}:00`}</div>
                  ))}
                </div>

                <div className="flex-1 grid grid-cols-7">
                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const day = new Date(weekStart);
                    day.setDate(weekStart.getDate() + dayIndex);
                    return (
                      <div key={dayIndex} className="border-r border-border last:border-r-0">
                        {hours.map((h) => (
                          <div
                            key={h}
                            onClick={() => setSelectedDate(new Date(isoAt(day, h)))}
                            onDragOver={allowDrop}
                            onDrop={(e) => onDropFromEvent(e, day, h)}

                            className={`h-14 border-b border-border p-1 ${sameHour(selectedDate, new Date(isoAt(day, h))) ? "ring-1 ring-neutral-100" : ""}`}
                          >
                            {/* events that match this hour */}
                            {(tasksByDate.get(day.toDateString()) ?? []).filter((t) => {
                              if (!t.dueAt) return false;
                              const dt = new Date(t.dueAt);
                              return dt.getHours() === h;
                            }).map((t) => (
                              <div key={t.id} className="mb-1 relative rounded px-1 py-0.5 text-xs bg-neutral-800 border border-border truncate">
                                {t.tags && t.tags.length > 0 && (
                                  <div className="absolute top-0 left-0 h-full w-1 flex flex-col rounded-l-md overflow-hidden">
                                    {t.tags.map((tag, i) => {
                                      const color = getTagColor(tag);
                                      const lightColor = lightenColor(color, 40);
                                      return (
                                        <div key={i} style={{ backgroundColor: lightColor, flex: 1 }} title={tag}></div>
                                      )
                                    })}
                                  </div>
                                )}
                                {t.title}
                              </div>
                            ))}
                            
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* right panels column (fixed width) */}
        <div className="max-w-96 flex flex-col gap-4 flex-initial">
          <div className="h-[60vh] bg-neutral-900 border border-border rounded-md overflow-auto p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-neutral-300 flex items-center gap-2"><CalendarIcon size={16}/> Selected day</h3>
              <div className="text-xs text-neutral-400">{selectedDate.toDateString()}</div>
            </div>

            <div className="space-y-2">
              {/* tasks for selectedDate */}
              {(tasksByDate.get(selectedDate.toDateString()) ?? []).map((t) => (
                <div key={t.id} className="relative p-2 rounded-md border border-border bg-neutral-800 flex items-center justify-between text-sm">
                  {t.tags && t.tags.length > 0 && (
                    <div className="absolute top-0 left-0 h-full w-1 flex flex-col rounded-l-md overflow-hidden">
                      {t.tags.map((tag, i) => {
                        const color = getTagColor(tag);
                        const lightColor = lightenColor(color, 40);
                        return (
                          <div key={i} style={{ backgroundColor: lightColor, flex: 1 }} title={tag}></div>
                        )
                      })}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="font-medium truncate">{t.title}</div>
                    <div className="text-xs text-neutral-400">{t.dueAt ? new Date(t.dueAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</div>
                  </div>
                  <div className="text-xs text-neutral-400 ml-3">{t.priority ?? ""}</div>
                
                
                
                
                </div>
              ))}

              {(tasksByDate.get(selectedDate.toDateString()) ?? []).length === 0 && (
                <div className="text-neutral-500 italic text-sm">No tasks on this day — enjoy the quiet!</div>
              )}
            </div>
          </div>

          <div className="h-[40vh] bg-neutral-900 border border-border rounded-md overflow-auto p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-neutral-300 flex items-center gap-2"><List size={16}/> Unscheduled</h3>
              <div className="text-xs text-neutral-400">Drag onto calendar</div>
            </div>

            <div className="space-y-2">
              {isLoading && <div className="text-neutral-400 text-sm">Loading tasks...</div>}
              {unscheduled.length === 0 && !isLoading && (
                <div className="text-neutral-500 italic text-sm">No unscheduled tasks — everything is planned 🎉</div>
              )}

              {unscheduled.map((t) => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={(e) => onDragStartTask(e, t.id)}
                  className="p-2 rounded-md border border-border bg-neutral-800 cursor-grab text-sm"
                >
                  {t.tags && t.tags.length > 0 && (
                    <div className="absolute top-0 left-0 h-full w-1 flex flex-col rounded-l-md overflow-hidden">
                      {t.tags.map((tag, i) => {
                        const color = getTagColor(tag);
                        const lightColor = lightenColor(color, 40);
                        return (
                          <div key={i} style={{ backgroundColor: lightColor, flex: 1 }} title={tag}></div>
                        )
                      })}
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{t.title}</div>
                      <div className="text-xs text-neutral-400">{t.priority ?? ""}</div>
                    </div>
                    <div className="text-xs text-neutral-400">⠿</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>


      {isFormOpen && (
        <TaskForm
          onSubmit={handleSubmit}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      <button
        onClick={() => setIsFormOpen(true)}
        className="text-neutral-500 fixed bottom-8 right-8 flex items-center justify-center w-12 h-12 !rounded-full !bg-neutral-800 hover:!text-neutral-50 hover:!border-none !border-border shadow-lg transition"
      >
        <Plus size={20} />
      </button>
      
    </div>

  );
};

export default CalendarView;
