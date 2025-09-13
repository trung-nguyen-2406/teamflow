// src/utils/dateUtils.ts
import { format, parseISO } from 'date-fns';

export function formatDate(dateStr?: string | null) {
  if (!dateStr) return '';
  return format(parseISO(dateStr), 'yyyy-MM-dd HH:mm');
}
