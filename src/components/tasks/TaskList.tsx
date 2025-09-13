import React, { useState } from "react";
import type { Task } from "../../types";
import { CalendarDays, Tag as TagIcon, User, ChevronDown, Trash2, Edit2 } from "lucide-react";
import TaskEditModal from "./TaskEditModal";
import { motion, AnimatePresence } from "framer-motion";

const TAG_COLOR_KEY = "app:tagColors";
const DEFAULT_COLORS = ["#ef4444","#fb923c","#f59e0b","#84cc16","#06b6d4","#60a5fa","#a78bfa","#f472b6","#94a3b8"];
function loadTagColors(): Record<string,string> { try { return JSON.parse(localStorage.getItem(TAG_COLOR_KEY) || "{}"); } catch { return {}; } }
function pickColorForTag(tag: string) { const map = loadTagColors(); if(map[tag]) return map[tag]; const keys = Object.keys(map); const color = DEFAULT_COLORS[(keys.length) % DEFAULT_COLORS.length]; map[tag] = color; localStorage.setItem(TAG_COLOR_KEY, JSON.stringify(map)); return color; }
function getTagColor(tag: string) { const map = loadTagColors(); return map[tag] ?? pickColorForTag(tag); }
function lightenColor(hex: string, percent: number): string {
  const mapping: Record<string, string> = {
    "#ef4444": "#f87171", // red → brighter red
    "#fb923c": "#fdba74", // orange → brighter orange
    "#f59e0b": "#fbbf24", // amber → brighter amber
    "#84cc16": "#a3e635", // lime → brighter lime
    "#06b6d4": "#22d3ee", // cyan → brighter cyan
    "#60a5fa": "#93c5fd", // blue → brighter blue
    "#a78bfa": "#c4b5fd", // violet → brighter violet
    "#f472b6": "#f9a8d4", // pink → brighter pink
    "#94a3b8": "#cbd5e1", // slate → brighter gray
  };

  if (mapping[hex]) {
    return mapping[hex];
  }

  // fallback: brighten + saturate with HSL
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  // RGB -> HSL
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  // tweak lightness + saturation
  l = Math.min(1, l + percent / 100);
  s = Math.min(1, s + percent / 100 * 0.5);

  // HSL -> RGB
  let r2, g2, b2;
  if (s === 0) {
    r2 = g2 = b2 = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r2 = hue2rgb(p, q, h + 1 / 3);
    g2 = hue2rgb(p, q, h);
    b2 = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (x: number) => {
    const h = Math.round(x * 255).toString(16);
    return h.length === 1 ? "0" + h : h;
  };
  return "#" + toHex(r2) + toHex(g2) + toHex(b2);
}
function isLightColor(hex: string) { if (!hex) return false; const c = hex.replace("#",""); const r = parseInt(c.substring(0,2),16); const g = parseInt(c.substring(2,4),16); const b = parseInt(c.substring(4,6),16); const l = 0.2126*r + 0.7152*g + 0.0722*b; return l > 180; }

interface TaskListProps { tasks: Task[]; onEdit: (id: string, updates: Partial<Task>) => void; onDelete: (id: string) => void; }

const SECTION_ORDER: { key: Task["status"], title: string, emptyMsg: string }[] = [
  { key: "todo", title: "To do", emptyMsg: "Nice — nothing queued here. Time for a coffee? ☕" },
  { key: "in-progress", title: "In progress", emptyMsg: "No active work. Breathe in... Breathe out." },
  { key: "done", title: "Done", emptyMsg: "No completed tasks yet — soon you'll celebrate! 🎉" },
];

const TAG_TEXT_BY_BG: Record<string, string> = {
  "#191919": "#D4D4D4", // Default
  "#252525": "#9B9B9B", // Gray
  "#2E2724": "#A27763", // Brown
  "#36291F": "#CB7B37", // Orange
  "#372E20": "#C19138", // Yellow
  "#242B26": "#4F9768", // Green
  "#1F282D": "#447ACB", // Blue
  "#2A2430": "#865DBB", // Purple
  "#2E2328": "#BA4A78", // Pink
  "#332523": "#BE524B", // Red
};

function getTagTextColor(bgHex: string) {
  if (!bgHex) return "#FFFFFF";
  const key = bgHex.toUpperCase();
  return TAG_TEXT_BY_BG[key] ?? (isLightColor(bgHex) ? "#111827" : "#FFFFFF");
}

export const TaskList: React.FC<TaskListProps> = ({ tasks, onEdit, onDelete }) => {
  const [expandedId, setExpandedId] = useState<string|null>(null);
  const [editingTask, setEditingTask] = useState<Task|null>(null);

  const toggleExpand = (id: string) => setExpandedId(prev => prev === id ? null : id);

  const renderCompactRow = (task: Task) => {
    
    (task.tags || []).forEach(t => pickColorForTag(t));
    return (
      <div className="border border-border rounded-t-md flex items-center justify-between p-3 cursor-pointer bg-neutral-800" onClick={() => toggleExpand(task.id)} role="button" aria-expanded={expandedId===task.id}>
        <div className="flex items-center gap-3 min-w-0 w-full">
          <input
            type="checkbox"
            checked={task.status === "done"}
            onClick={e => e.stopPropagation()}
            onChange={e => { e.stopPropagation(); onEdit(task.id, { status: e.target.checked ? "done" : "todo" }); }}
            className="w-4 h-4 accent-neutral-400"
          />

          <div className="w-full">
            <div className="flex items-center gap-2 w-full">
              <span className={`truncate font-medium ${task.status === "done" ? "line-through text-neutral-400" : ""}`} title={task.title}>{task.title}</span>

              {task.priority && (
                <span className={`text-xs px-2 py-0.5 rounded ${task.priority==="high" ? "bg-[#332523] text-[#BE524B]" : task.priority==="medium" ? "bg-[#372E20] text-[#C19138]": "bg-neutral-700 text-neutral-100"}`}>{task.priority}</span>
              )}
              <span className="flex items-center gap-1 ml-auto">

                <span onClick={e => { e.stopPropagation(); setEditingTask(task); }} title="Edit" className="p-1 text-neutral-500 hover:text-neutral-50 rounded w-6 transition-colors">
                  <Edit2 size={14}/>
                </span>

                <span onClick={e => { e.stopPropagation(); onDelete(task.id); }} title="Delete" className="p-1 rounded text-neutral-500 hover:text-neutral-50 w-6 transition-colors">
                  <Trash2 size={14}/>
                </span>

                <span onClick={e => { e.stopPropagation(); toggleExpand(task.id); }} title={expandedId===task.id ? "Collapse" : "Expand"} className={`p-1 rounded text-neutral-500 hover:text-neutral-50 transform transition-all w-6 ${expandedId===task.id ? "rotate-180" : ""}`}>
                  <ChevronDown size={14} className="px-auto"/>
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1">
              {task.dueAt && <span className="flex items-center gap-1"><CalendarDays size={14}/> <span className="truncate">{new Date(task.dueAt).toLocaleString()}</span></span>}

              
              <div className="flex-1 flex items-center justify-end gap-2">
                {task.tags && task.tags.length > 0 && (
                  <>
                    {task.tags.slice(0, 3).map(t => {
                      const color = getTagColor(t);
                      const textColor = getTagTextColor(color);
                      return (
                        <span
                          key={t}
                          title={t}
                          style={{ backgroundColor: color, color: textColor }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs max-w-[8rem] truncate"
                        >
                          <span className="truncate">{t.length > 20 ? t.slice(0, 20) : t}</span>
                        </span>
                      );
                    })}
                    {task.tags.length > 3 && <span className="text-xs text-neutral-400">+{task.tags.length - 3}</span>}
                  </>
                )}
              </div>

            </div>
          </div>
        </div>

        
      </div>
    );
  };

  return (
    <>
      {SECTION_ORDER.map(section => {
        const rows = tasks.filter(t => t.status === section.key);
        return (
          <section key={section.key} className="mb-8">
            <h2 className="text-sm font-semibold text-neutral-600 mb-3">{section.title}</h2>

            {rows.length === 0 ? (
              <div className="p-4 rounded-md border border-border bg-neutral-900 text-neutral-400 italic">{section.emptyMsg}</div>
            ) : (
              <ul className="space-y-3">
                {rows.map(task => (
                  <li key={task.id} className="bg-neutral-900 rounded-md overflow-hidden transition-all">
                    {renderCompactRow(task)}
                    {expandedId === task.id && (
                      <AnimatePresence>
                      <motion.div 
                        initial={{ opacity:0.5, y:-10 }}
                        animate={{ opacity:1, y: 0 }}
                        exit={{ opacity:0.5,  y:-10 }}
                        transition={{ duration: 0.25, ease: "easeInOut", type:"spring", stiffness: 600, damping: 30 }}
                        style={{ transformOrigin: "top" }}
                        >
                        <div className="border-l border-r border-b rounded-b-md border-border p-3 bg-neutral-800 text-sm text-neutral-200">
                        {task.description ? <p className="mb-2 whitespace-pre-wrap">{task.description}</p> : <p className="mb-2 text-neutral-400 italic">No description</p>}

                        <div className="flex flex-wrap gap-4 text-xs text-neutral-300">
                          <div className="flex items-center gap-2"><User size={14}/> <span>{task.assigneeId ?? "Unassigned"}</span></div>
                          <div className="flex items-center gap-2"><CalendarDays size={14}/> <span>{task.dueAt ? new Date(task.dueAt).toLocaleString() : "No due date"}</span></div>
                          <div className="flex items-center gap-2"><TagIcon size={14}/> <span>{task.tags && task.tags.length ? task.tags.join(", ") : "No tags"}</span></div>
                        </div>
                        </div>
                      </motion.div>
                      </AnimatePresence>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onSubmit={(updates) => { onEdit(editingTask.id, updates); setEditingTask(null); }}
          onClose={() => setEditingTask(null)}
        />
      )}
    </>
  );
};

export default TaskList;
export { getTagColor, lightenColor, getTagTextColor };