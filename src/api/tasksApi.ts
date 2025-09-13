// src/api/tasksApi.ts
import { supabase } from './supabaseClient';
import type { Task, TaskStatus } from '../types';

/**
 * Helper: map DB row (snake_case) -> Task (camelCase)
 */
function dbRowToTask(row: any): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    assigneeId: row.assignee_id ?? null,
    dueAt: row.due_at ?? null,
    startAt: row.start_at ?? null,
    estimatedMinutes: row.estimated_minutes ?? null,
    priority: row.priority ?? null,
    status: row.status as TaskStatus,
    tags: row.tags ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? undefined,
  };
}

/**
 * Helper: map partial Task -> DB payload (snake_case)
 */
function taskToDbPayload(task: Partial<Task>) {
  return {
    title: task.title,
    description: task.description ?? null,
    assignee_id: task.assigneeId ?? null,
    due_at: task.dueAt ?? null,
    start_at: task.startAt ?? null,
    estimated_minutes: task.estimatedMinutes ?? null,
    priority: task.priority ?? null,
    status: task.status ?? 'todo',
    tags: task.tags ?? [],
    created_at: task.createdAt ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

/**
 * Fetch tasks (uses supabase client)
 */
export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchTasks error', error);
    throw error;
  }
  return (data ?? []).map(dbRowToTask);
}

/**
 * Create task (try supabase-js, fallback to direct fetch)
 */
export async function createTask(task: Partial<Task>): Promise<Task> {
  const payload = taskToDbPayload(task);

  try {
    const res = await supabase.from('tasks').insert([payload]).select().single();
    if ((res as any).error) throw (res as any).error;
    return dbRowToTask((res as any).data ?? (res as any));
  } catch (err) {
    console.warn('supabase-js insert failed, falling back to direct fetch', err);

    const base = (supabase as any).rest?.url || (import.meta.env.VITE_SUPABASE_URL + '/rest/v1');
    const anon = (supabase as any).supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY;

    const r = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anon,
        Authorization: `Bearer ${anon}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });

    const data = await r.json();
    if (!r.ok) {
      console.error('Direct REST insert failed', r.status, data);
      throw data;
    }
    // PostgREST returns an array of created rows
    return dbRowToTask(data[0]);
  }
}

/**
 * Update task (partial updates)
 */
export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  const dbUpdates: any = { updated_at: new Date().toISOString() };
  if (updates.title !== undefined) dbUpdates.title = updates.title;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.assigneeId !== undefined) dbUpdates.assignee_id = updates.assigneeId;
  if (updates.dueAt !== undefined) dbUpdates.due_at = updates.dueAt;
  if (updates.startAt !== undefined) dbUpdates.start_at = updates.startAt;
  if (updates.estimatedMinutes !== undefined) dbUpdates.estimated_minutes = updates.estimatedMinutes;
  if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.tags !== undefined) dbUpdates.tags = updates.tags;

  try {
    const res = await supabase.from('tasks').update(dbUpdates).eq('id', id).select().single();
    if ((res as any).error) throw (res as any).error;
    return dbRowToTask((res as any).data ?? (res as any));
  } catch (err) {
    console.warn('supabase-js update failed, trying direct REST fallback', err);

    const base = (supabase as any).rest?.url || (import.meta.env.VITE_SUPABASE_URL + '/rest/v1');
    const anon = (supabase as any).supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY;
    const r = await fetch(`${base}/tasks?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: anon,
        Authorization: `Bearer ${anon}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify(dbUpdates),
    });

    const data = await r.json();
    if (!r.ok) {
      console.error('Direct REST update failed', r.status, data);
      throw data;
    }
    return dbRowToTask(data[0]);
  }
}

/**
 * Delete task
 */
export async function deleteTask(id: string): Promise<void> {
  try {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
    return;
  } catch (err) {
    console.warn('supabase-js delete failed, trying direct REST fallback', err);

    const base = (supabase as any).rest?.url || (import.meta.env.VITE_SUPABASE_URL + '/rest/v1');
    const anon = (supabase as any).supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY;
    const r = await fetch(`${base}/tasks?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        apikey: anon,
        Authorization: `Bearer ${anon}`,
      },
    });
    if (!r.ok) {
      const text = await r.text();
      console.error('Direct REST delete failed', r.status, text);
      throw new Error(text);
    }
    return;
  }
}
