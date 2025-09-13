// src/utils/smartSuggest.ts
import type { Task, Member } from '../types';

// Simple heuristic: assign to member with least total estimatedMinutes for the day
export function smartSuggestAssignee(tasks: Task[], members: Member[], dueAt: string): Member | null {
  if (!members.length) return null;
  const day = dueAt?.slice(0, 10);
  const workload: Record<string, number> = {};
  members.forEach(m => (workload[m.id] = 0));
  tasks.forEach(t => {
    if (t.dueAt?.slice(0, 10) === day && t.assigneeId && t.estimatedMinutes) {
      workload[t.assigneeId] += t.estimatedMinutes;
    }
  });
  let min = Infinity;
  let best: Member | null = null;
  members.forEach(m => {
    if (workload[m.id] < min) {
      min = workload[m.id];
      best = m;
    }
  });
  return best;
}
