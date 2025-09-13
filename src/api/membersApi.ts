import { supabase } from './supabaseClient';
import type { Member } from '../types';

export async function fetchMembers() {
  const { data, error } = await supabase.from('members').select('*');
  if (error) throw error;
  return data as Member[];
}

export async function createMember(member: Partial<Member>) {
  const { data, error } = await supabase.from('members').insert([member]).select().single();
  if (error) throw error;
  return data as Member;
}

export async function updateMember(id: string, updates: Partial<Member>) {
  const { data, error } = await supabase.from('members').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data as Member;
}

export async function deleteMember(id: string) {
  const { error } = await supabase.from('members').delete().eq('id', id);
  if (error) throw error;
}
