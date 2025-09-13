
// Type aliases
export type ID = string;
export type TaskStatus = 'todo' | 'in-progress' | 'done';

// Task type
export interface Task {
  id: ID;
  title: string;
  description?: string;
  assigneeId?: ID | null;
  dueAt?: string | null; // ISO string
  startAt?: string | null; // ISO string
  estimatedMinutes?: number | null;
  priority?: 'low' | 'medium' | 'high';
  status: TaskStatus;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
}

//Mock type
// for team tasks 
export interface TTask extends Task {
  teamId?: ID | null;
  assignedBy?: ID | null;
  accepted?: boolean | null;
}

// Member 
export interface Member {
  id: ID;
  name: string;
  email?: string;
  avatarUrl?: string;

  teams?: ID[];
  friends?: ID[];
  role?: string;
}

//Team
export interface Team {
  id: ID;
  name: string;
  cover?: string;
  description?: string;
}