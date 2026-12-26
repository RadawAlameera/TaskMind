import type { Priority, Subtask, Task, TaskFilterStatus } from '../types';

export type DueDateState = 'none' | 'completed' | 'overdue' | 'today' | 'upcoming' | 'normal';

export interface DueDateInfo {
  state: DueDateState;
  label: string;
  formattedDate: string;
}

export function getTodayIsoLocal(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultTimeRounded(referenceDate = new Date()): string {
  const d = new Date(referenceDate.getTime());
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return `${String(d.getHours()).padStart(2, '0')}:00`;
}

export function formatTurkishDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, y, m, d] = match;
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const monthIdx = Number(m) - 1;
  const monthName = months[monthIdx] ?? m;
  return `${Number(d)} ${monthName} ${y}`;
}

export function getDueDateInfo(
  dueDate: string | null,
  completed: boolean,
  todayIso = getTodayIsoLocal(),
  dueTime: string | null = null,
): DueDateInfo {
  if (!dueDate && !dueTime) {
    return { state: 'none', label: '', formattedDate: '' };
  }
  if (!dueDate && dueTime) {
    return { state: completed ? 'completed' : 'normal', label: dueTime, formattedDate: dueTime };
  }
  const baseDate = formatTurkishDate(dueDate!);
  const formattedDate = dueTime ? `${baseDate} · ${dueTime}` : baseDate;
  if (completed) {
    return { state: 'completed', label: formattedDate, formattedDate };
  }

  const dueMs = Date.parse(`${dueDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayIso}T00:00:00Z`);
  if (Number.isNaN(dueMs) || Number.isNaN(todayMs)) {
    return { state: 'normal', label: formattedDate, formattedDate };
  }

  const diffDays = Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { state: 'overdue', label: `Gecikti · ${formattedDate}`, formattedDate };
  }
  if (diffDays === 0) {
    return { state: 'today', label: `Bugün · ${formattedDate}`, formattedDate };
  }
  if (diffDays <= 3) {
    return { state: 'upcoming', label: `Yaklaşıyor · ${formattedDate}`, formattedDate };
  }
  return { state: 'normal', label: formattedDate, formattedDate };
}

export const PRIORITY_META: Record<Priority, { label: string; rank: number; className: string }> = {
  high: {
    label: 'Yüksek',
    rank: 0,
    className: 'tm-priority-high',
  },
  medium: {
    label: 'Orta',
    rank: 1,
    className: 'tm-priority-medium',
  },
  low: {
    label: 'Düşük',
    rank: 2,
    className: 'tm-priority-low',
  },
};

export function getSubtaskProgress(subtasks: Subtask[]): { done: number; total: number } {
  const total = subtasks.length;
  const done = subtasks.reduce((acc, s) => acc + (s.completed ? 1 : 0), 0);
  return { done, total };
}

export function filterTasks(
  tasks: Task[],
  query: string,
  status: TaskFilterStatus,
  priority: Priority | 'all' = 'all',
): Task[] {
  const normalizedQuery = query.trim().toLocaleLowerCase('tr');
  return tasks.filter((task) => {
    if (priority !== 'all' && task.priority !== priority) return false;
    if (status === 'open' && task.completed) return false;
    if (status === 'completed' && !task.completed) return false;
    if (!normalizedQuery) return true;
    const inTitle = task.title.toLocaleLowerCase('tr').includes(normalizedQuery);
    const inDesc = task.description.toLocaleLowerCase('tr').includes(normalizedQuery);
    const inAssignee = (task.assignee ?? '').toLocaleLowerCase('tr').includes(normalizedQuery);
    const inEmail = (task.contactEmail ?? '').toLocaleLowerCase('tr').includes(normalizedQuery);
    const inLocation = (task.location ?? '').toLocaleLowerCase('tr').includes(normalizedQuery);
    const inSub = task.subtasks.some((s) => s.title.toLocaleLowerCase('tr').includes(normalizedQuery));
    return inTitle || inDesc || inAssignee || inEmail || inLocation || inSub;
  });
}

export function isValidEmailInput(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function getPasswordValidationError(password: string): string | null {
  if (!password) return 'Şifre zorunludur.';
  if (password.length < 8) return 'Şifre en az 8 karakter olmalıdır.';
  return null;
}

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr');
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('tr');
}
