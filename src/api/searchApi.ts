import { supabase } from './supabaseClient';
import type { Task } from '../types';

export async function searchTasksServer(q: string): Promise<Task[]> {
  if (!q || q.trim().length === 0) return [];

  
  const safe = q.replace(/%/g, '\\%').replace(/'/g, "''");

  const orFilter = `title.ilike.%${safe}%,description.ilike.%${safe}%`;

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .or(orFilter)
    .limit(50);

  if (error) throw error;
  return data as Task[];
}
