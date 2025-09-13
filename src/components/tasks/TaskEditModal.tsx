// src/components/tasks/TaskEditModal.tsx
import React, { useEffect, useState, useRef } from "react";
import type { Task, TaskStatus } from "../../types";
import { X, Plus } from "lucide-react";

const TAG_COLOR_KEY = "app:tagColors";
const DEFAULT_COLORS = [
  "#191919", // Default bg
  "#252525", // Gray bg
  "#2E2724", // Brown bg
  "#36291F", // Orange bg
  "#372E20", // Yellow bg
  "#242B26", // Green bg
  "#1F282D", // Blue bg
  "#2A2430", // Purple bg
  "#2E2328", // Pink bg
  "#332523", // Red bg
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

function loadTagColors(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(TAG_COLOR_KEY) || "{}");
  } catch {
    return {};
  }
}
function saveTagColors(map: Record<string, string>) {
  try {
    localStorage.setItem(TAG_COLOR_KEY, JSON.stringify(map));
  } catch {}
}
function pickColorForTag(tag: string): string {
  const map = loadTagColors();
  if (map[tag]) return map[tag];
  const keys = Object.keys(map);
  const color = DEFAULT_COLORS[(keys.length) % DEFAULT_COLORS.length];
  map[tag] = color;
  saveTagColors(map);
  return color;
}
function setTagColor(tag: string, color: string) {
  const map = loadTagColors();
  map[tag] = color;
  saveTagColors(map);
}
function getTagColor(tag: string) {
  const map = loadTagColors();
  return map[tag] ?? pickColorForTag(tag);
}

// fallback luminance-based text color when we don't have an exact mapping
function luminance(hex: string) {
  if (!hex) return 0;
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  const srgb = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const L = 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
  return L;
}
function getTagTextColor(tag: string) {
  const bg = getTagColor(tag);
  // prefer explicit mapping if present
  const mapped = TAG_TEXT_BY_BG[bg?.toUpperCase?.() ?? bg] ?? TAG_TEXT_BY_BG[bg?.toLowerCase?.() ?? bg];
  if (mapped) return mapped;
  const L = luminance(bg);
  return L > 0.5 ? "#111827" : "#ffffff";
}

interface TaskEditModalProps {
  task: Task;
  onSubmit: (updates: Partial<Task>) => void;
  onClose: () => void;
}

export const TaskEditModal: React.FC<TaskEditModalProps> = ({ task, onSubmit, onClose }) => {
  const [title, setTitle] = useState(task.title || "");
  const [description, setDescription] = useState(task.description ?? "");
  const [dueAt, setDueAt] = useState<string>(task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 16) : "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">(task.priority ?? "medium");
  const [status, setStatus] = useState<TaskStatus>(task.status ?? "todo");

  const [tags, setTags] = useState<string[]>(task.tags ?? []);
  const [newTag, setNewTag] = useState("");

  // which tag's palette is open (tag string) or null
  const [paletteOpenFor, setPaletteOpenFor] = useState<string | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTitle(task.title || "");
    setDescription(task.description ?? "");
    setDueAt(task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 16) : "");
    setPriority(task.priority ?? "medium");
    setStatus(task.status ?? "todo");
    setTags(task.tags ?? []);
    setPaletteOpenFor(null);
  }, [task]);

  // close palette when clicking outside
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!paletteRef.current) return;
      if (!(e.target instanceof Node)) return;
      if (!paletteRef.current.contains(e.target)) {
        setPaletteOpenFor(null);
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const MAX_TAG_LEN = 20;

  const addTag = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return setNewTag("");
    const limited = cleaned.length > MAX_TAG_LEN ? cleaned.slice(0, MAX_TAG_LEN) : cleaned;
    if (tags.includes(limited)) {
      setNewTag("");
      return;
    }
    pickColorForTag(limited);
    setTags((s) => [...s, limited]);
    setNewTag("");
  };

  const removeTag = (t: string) => {
    setTags((s) => s.filter((x) => x !== t));
    // also remove color mapping? keep it (user might reuse)
  };

  const openPalette = (tag: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPaletteOpenFor((prev) => (prev === tag ? null : tag));
  };

  const applyColorToTag = (tag: string, color: string) => {
    setTagColor(tag, color);
    setTags((s) => [...s]);
    setPaletteOpenFor(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const updates: Partial<Task> = {
      title: title.trim(),
      description: description || undefined,
      dueAt: dueAt ? new Date(dueAt).toISOString() : null,
      priority,
      status,
      tags,
    };
    onSubmit(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-border bg-neutral-900 shadow-xl">
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Edit Task</h3>
            <button type="button" onClick={onClose} className="text-xs text-neutral-400 hover:!bg-[#332523] hover:!text-[#BE524B] !border-none !transition-colors">Close</button>
          </div>

          <input
            type="text"
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md bg-neutral-800 px-3 py-2 text-lg outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-blue-500"
            autoFocus
          />

          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md bg-neutral-800 px-3 py-2 text-sm resize-y outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-blue-500"
            rows={4}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Due</label>
              <input
                type="datetime-local"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="w-full rounded-md bg-neutral-800 px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full rounded-md bg-neutral-800 px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-400 mb-2">Tags (max {MAX_TAG_LEN} chars)</label>

            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((t) => {
                const bg = getTagColor(t);
                const textColor = getTagTextColor(t);
                const isOpen = paletteOpenFor === t;
                return (
                  <div key={t} className="relative inline-flex items-center">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs max-w-[10rem] truncate"
                      style={{ backgroundColor: bg, color: textColor }}
                      title={t}
                    >
                      <span className="truncate block">{t}</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeTag(t); }}
                        className="ml-1 !p-0.5 !py-1 rounded-full !bg-transparent !border-none hover:!text-white"
                        title="Remove tag"
                        style={{ color: textColor }}
                      >
                        <X size={12} />
                      </button>
                    </span>

                    {/* small swatch button to open palette */}
                    <button
                      type="button"
                      onClick={(e) => openPalette(t, e)}
                      className="ml-1 w-5 h-5 rounded-full border border-border flex items-center justify-center"
                      style={{ backgroundColor: bg, color: textColor }}
                      title="Change color"
                    >
                      ▾
                    </button>

                    {/* palette */}
                    {isOpen && (
                      <div
                        ref={paletteRef}
                        className="absolute bottom-full mb-2 left-0 z-50 flex gap-1 p-2 rounded-md border border-border bg-neutral-900 shadow"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {DEFAULT_COLORS.map((c) => {
                          const txt = TAG_TEXT_BY_BG[c.toUpperCase()] ?? getTagTextColor(t);
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => applyColorToTag(t, c)}
                              title={c}
                              className="w-6 h-6 rounded-full border"
                              style={{ backgroundColor: c, color: txt }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Add tag (Enter)"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value.slice(0, MAX_TAG_LEN))}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(newTag); } }}
                className="flex-1 rounded-md bg-neutral-800 px-2 py-2 text-sm outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => addTag(newTag)}
                className="!px-1 py-2 text-neutral-500 rounded-md !bg-transparent !border-none hover:!text-[#4F9768]"
                title="Add tag"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-md border hover:!bg-[#332523] hover:!text-[#BE524B] !border-none !transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm rounded-md hover:!bg-[#242B26] hover:!text-[#4F9768] !border-none !transition-colors">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskEditModal;
