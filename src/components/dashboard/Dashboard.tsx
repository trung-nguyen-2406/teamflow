import React, { useMemo } from "react";
import type { Task } from "../../types";
import {
  Check,
  CalendarOff,
  Users,
  TrendingUp,
  BarChart2,
} from "lucide-react";
import { getTagColor, getTagTextColor } from "../tasks/TaskList";

/*helpers */
function formatShortDateISO(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric" });
}
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** pick tag color fallback for when theres no pre determined color */


const SmallCard: React.FC<{ title: string; value: React.ReactNode; hint?: string; icon?: React.ReactNode }> = ({ title, value, hint, icon }) => (
  <div className="bg-neutral-900 border border-border rounded-md p-4 flex-1 min-w-[160px]">
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-xs text-neutral-400">{title}</div>
        <div className="text-2xl font-semibold">{value}</div>
        {hint && <div className="text-xs text-neutral-500 mt-1">{hint}</div>}
      </div>
      {icon && <div className="text-neutral-400">{icon}</div>}
    </div>
  </div>
);

import { motion } from "framer-motion";

const ProgressBar: React.FC<{ percent: number }> = ({ percent }) => {
  const p = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div>
      <div className="text-xs text-neutral-400 mb-2">Completion</div>
      <div className="w-full bg-neutral-800 rounded-full h-3 overflow-hidden border border-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${p}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-3 rounded-l-full bg-gradient-to-r from-green-500 to-green-400"
        />
      </div>
      <div className="text-xs text-neutral-400 mt-2">{p}% complete</div>
    </div>
  );
};

const PieStatus: React.FC<{ counts: Record<string, number>; size?: number }> = ({ counts, size = 120 }) => {
  const total = Object.values(counts).reduce((s, c) => s + c, 0) || 1;
  const colors: Record<string, string> = { todo: "#94a3b8", "in-progress": "#60a5fa", done: "#34d399" };
  const radius = size / 2 - 6;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const entries = Object.entries(counts);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      <g transform={`translate(${size / 2}, ${size / 2})`}>
        {entries.map(([k, v]) => {
          const slice = (v / total) * circumference;
          const stroke = colors[k] ?? "#cbd5e1";
          const dash = `${slice} ${circumference - slice}`;

          const circle = (
            <motion.circle
              key={k}
              r={radius}
              fill="transparent"
              stroke={stroke}
              strokeWidth={12}
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: dash }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          );
          offset += slice;
          return circle;
        })}
      </g>
    </svg>
  );
};

const LineChart: React.FC<{ points: number[]; height?: number; color?: string }> = ({ points, height = 56, color = "#60a5fa" }) => {
  const width = Math.max(100, points.length * 12);
  const max = Math.max(...points, 1);
  const stepX = width / Math.max(points.length - 1, 1);
  const path = points.map((v, i) => `${i === 0 ? "M" : "L"} ${i * stepX} ${height - (v / max) * height}`).join(" ");

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="rounded">
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      />
      {points.map((v, i) => (
        <motion.circle
          key={i}
          cx={i * stepX}
          cy={height - (v / max) * height}
          r={2.2}
          fill={color}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 + i * 0.05, duration: 0.3 }}
        />
      ))}
    </svg>
  );
};


function getCounts(tasks: Task[]) {
  const total = tasks.length;
  let done = 0;
  let inProgress = 0;
  let todo = 0;
  let overdue = 0;
  let unscheduled = 0;
  const now = new Date();
  for (const t of tasks) {
    if (!t.dueAt && !t.startAt) unscheduled++;
    if (t.status === "done") done++;
    if (t.status === "in-progress") inProgress++;
    if (t.status === "todo") todo++;
    if (t.dueAt) {
      const due = new Date(t.dueAt);
      if (due < now && t.status !== "done") overdue++;
    }
  }
  return { total, done, inProgress, todo, overdue, unscheduled };
}

function topTags(tasks: Task[], topN = 6) {
  const map = new Map<string, number>();
  for (const t of tasks) {
    (t.tags || []).forEach((tg) => map.set(tg, (map.get(tg) || 0) + 1));
  }
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, topN);
}

/* Main component */
export const Dashboard: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const counts = useMemo(() => getCounts(tasks), [tasks]);

  // donut chart data
  const statusCounts: Record<string, number> = useMemo(() => {
    return {
      todo: tasks.filter((t) => t.status === "todo").length,
      "in-progress": tasks.filter((t) => t.status === "in-progress").length,
      done: tasks.filter((t) => t.status === "done").length,
    };
  }, [tasks]);

  // line chart data (last 14 days)
  const completedPerDay = useMemo(() => {
    const days = 14;
    const arr = new Array<number>(days).fill(0);
    const start = daysAgo(days - 1);
    for (const t of tasks) {
      if (t.status === "done") {
        const d = new Date(t.updatedAt ?? t.createdAt);
        if (d >= start) {
          const diff = Math.floor((d.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
          if (diff >= 0 && diff < days) arr[diff] = arr[diff] + 1;
        }
      }
    }
    return arr;
  }, [tasks]);

  const upcoming = useMemo(() => {
    return tasks
      .filter((t) => t.dueAt)
      .sort((a, b) => new Date((a.dueAt as string)).getTime() - new Date((b.dueAt as string)).getTime())
      .slice(0, 5);
  }, [tasks]);

  const tagRanks = useMemo(() => topTags(tasks, 8), [tasks]);

  return (
    <div className="space-y-6 pl-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Productivity Overview</h2>
          <p className="text-xs text-neutral-400 mt-1">Snapshot of your tasks and progress — useful metrics for students.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-neutral-400">Last updated: {new Date().toLocaleString()}</div>
        </div>
      </div>

      {/* Top cards */}
      <div className="flex gap-4">
        <SmallCard title="Total tasks" value={counts.total} hint="All tasks in DB" icon={<BarChart2 />} />
        <SmallCard title="Done" value={<div className="flex items-center gap-2"><Check className="text-green-400" />{counts.done}</div>} hint="Tasks completed" icon={<Check />} />
        <SmallCard title="Unscheduled" value={<div className="flex items-center gap-2"><CalendarOff className="text-yellow-400" />{counts.unscheduled}</div>} hint="Tasks without dates" icon={<CalendarOff />} />
        <SmallCard title="Overdue" value={counts.overdue} hint="Past due & not done" icon={<TrendingUp />} />
      </div>

      {/* Main grid*/}
      <div className="grid grid-cols-12 gap-6">
        {/* left big area */}
        <div className="col-span-8 space-y-4">
          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold">Completion progress</div>
              <div className="text-xs text-neutral-400">{counts.done} / {counts.total} done</div>
            </div>
            <ProgressBar percent={(counts.done / Math.max(1, counts.total)) * 100} />
          </div>

          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Tasks done — last 14 days</div>
              <div className="text-xs text-neutral-400">Daily completions</div>
            </div>
            <div className="h-auto">
              <LineChart points={completedPerDay} color="#60a5fa" />
            </div>
            
          </div>

          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Status distribution</div>
              <div className="text-xs text-neutral-400">Breakdown by status</div>
            </div>

            <div className="flex items-center gap-6">
              <div className="w-36">
                <PieStatus counts={statusCounts} />
              </div>

              <div className="flex-1">
                <div className="text-xs text-neutral-400 mb-2">Status counts</div>
                <div className="flex gap-2 items-center">
                  <div className="w-2 h-2 rounded-full bg-neutral-400" /> <div className="text-xs">To do: {statusCounts.todo}</div>
                </div>
                <div className="flex gap-2 items-center mt-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400" /> <div className="text-xs">In progress: {statusCounts["in-progress"]}</div>
                </div>
                <div className="flex gap-2 items-center mt-2">
                  <div className="w-2 h-2 rounded-full bg-green-400" /> <div className="text-xs">Done: {statusCounts.done}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* right area */}
        <div className="col-span-4 space-y-4">
          <div className="bg-neutral-900 border border-border rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Quick stats</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-neutral-800 p-3 rounded border border-border text-center">
                <div className="text-xs text-neutral-400">In progress</div>
                <div className="text-xl font-semibold">{counts.inProgress}</div>
              </div>
              <div className="bg-neutral-800 p-3 rounded border border-border text-center">
                <div className="text-xs text-neutral-400">Overdue</div>
                <div className="text-xl font-semibold">{counts.overdue}</div>
              </div>

              <div className="bg-neutral-800 p-3 rounded border border-border text-center">
                <div className="text-xs text-neutral-400">Avg estimate</div>
                <div className="text-xl font-semibold">
                  {(() => {
                    const nums = tasks.map((t) => t.estimatedMinutes ?? 0).filter(Boolean);
                    if (nums.length === 0) return "—";
                    return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
                  })()}
                </div>
              </div>

              <div className="bg-neutral-800 p-3 rounded border border-border text-center">
                <div className="text-xs text-neutral-400">Unscheduled</div>
                <div className="text-xl font-semibold">{counts.unscheduled}</div>
              </div>
            </div>
          </div>

          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Top tags</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {tagRanks.length === 0 && <div className="text-neutral-500 text-sm italic">No tags yet</div>}
              {tagRanks.map(([tag, n]) => (
                <div key={tag} className="inline-flex items-center gap-2 rounded-md px-2 py-1 bg-neutral-800 border border-border text-xs" style={{ backgroundColor: getTagColor(tag), color: getTagTextColor(getTagColor(tag)) }}>
                  <span className="truncate max-w-[8rem]" >{tag}</span>
                  <span className="text-neutral-400 text-xs">· {n}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold flex items-center gap-2"><Users size={16} /> Team tasking (future)</div>
              <div className="text-xs text-neutral-400">Beta</div>
            </div>

            <div className="text-neutral-400 text-sm italic mb-3">Placeholder board — we'll show member workloads & assignments here later.</div>

            <div className="space-y-2">
              <div className="bg-neutral-800 p-3 rounded border border-border">
                <div className="text-xs text-neutral-400">Members</div>
                <div className="text-sm font-medium mt-1">No team data</div>
              </div>

              <div className="bg-neutral-800 p-3 rounded border border-border">
                <div className="text-xs text-neutral-400">Quick actions</div>
                <div className="flex gap-2 mt-2">
                  <button className="px-2 py-1 rounded bg-neutral-700 !text-xs flex-1">Create team</button>
                  <button className="px-2 py-1 rounded border border-border !text-xs flex-1">Invite</button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-neutral-900 border border-border rounded-md p-4">
            <div className="text-sm font-semibold mb-3">Upcoming deadlines</div>
            <div className="space-y-2">
              {upcoming.length === 0 && <div className="text-neutral-500 italic text-sm">No upcoming deadlines</div>}
              {upcoming.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 p-2 rounded bg-neutral-800 border border-border">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{t.title}</div>
                    <div className="text-xs text-neutral-400">{formatShortDateISO(t.dueAt)}</div>
                  </div>
                  <div className="text-xs text-neutral-400">{t.priority ?? ""}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
