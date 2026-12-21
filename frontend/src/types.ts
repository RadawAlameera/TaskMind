export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;

}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  boardId: string;
  listId: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  dueTime: string | null;
  location: string;
  assignee: string;
  contactEmail: string;
  coverImage: string | null;
  completed: boolean;
  position: number;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface BoardList {
  id: string;
  boardId: string;
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  contactEmail: string;
  coverImage: string | null;
  position: number;
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}

export interface BoardSummary {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  contactEmail: string;
  coverImage: string | null;
  listCount: number;
  taskCount: number;
  completedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BoardDetail {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  contactEmail: string;
  coverImage: string | null;
  lists: BoardList[];
  createdAt: string;
  updatedAt: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

export type TaskFilterStatus = 'all' | 'open' | 'completed';

export interface RankedEmail {
  id: string;
  threadId: string;
  subject: string;
  fromName: string;
  fromEmail: string;
  date: string;
  snippet: string;
  unread: boolean;
  starred: boolean;
  importanceScore: number;
  tier: 'critical' | 'high' | 'normal' | 'low';
  reason: string;
  suggestedTaskTitle: string;
  suggestedPriority: Priority;
  suggestedDueDate: string | null;
}
