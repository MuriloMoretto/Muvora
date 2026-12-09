import type { Task } from '../types';
import { formatDateTime, formatTime, isSameDay, startOfDay } from './date';

export type TaskBucket = 'overdue' | 'today' | 'tomorrow' | 'later' | 'none';

export function isOverdue(task: Task, now = new Date()): boolean {
  return !task.done && task.dueAt !== null && new Date(task.dueAt).getTime() < now.getTime();
}

/** Em que grupo do dia a tarefa pendente se encaixa. */
export function bucketOf(task: Task, now = new Date()): TaskBucket {
  if (!task.dueAt) return 'none';
  const due = new Date(task.dueAt);
  if (due.getTime() < now.getTime()) return 'overdue';
  if (isSameDay(due, now)) return 'today';
  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isSameDay(due, tomorrow)) return 'tomorrow';
  return 'later';
}

/** "Hoje, 14:30", "Amanhã, 14:30" ou "ter., 02 dez., 14:30". */
export function formatDue(iso: string, now = new Date()): string {
  const due = new Date(iso);
  if (isSameDay(due, now)) return `Hoje, ${formatTime(iso)}`;
  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isSameDay(due, tomorrow)) return `Amanhã, ${formatTime(iso)}`;
  return formatDateTime(iso);
}

export type PostponeKey = 'hour' | 'tomorrow' | 'week';

export const POSTPONE_OPTIONS: { key: PostponeKey; label: string }[] = [
  { key: 'hour', label: 'Daqui a 1 hora' },
  { key: 'tomorrow', label: 'Amanhã, no mesmo horário' },
  { key: 'week', label: 'Na próxima semana, no mesmo horário' },
];

/** Novo prazo ao adiar uma tarefa. */
export function postponedDue(task: Task, key: PostponeKey, now = new Date()): Date {
  if (key === 'hour') return new Date(now.getTime() + 3_600_000);
  const base = task.dueAt ? new Date(task.dueAt) : new Date(now);
  const next = new Date(now);
  next.setHours(base.getHours(), base.getMinutes(), 0, 0);
  next.setDate(next.getDate() + (key === 'tomorrow' ? 1 : 7));
  return next;
}
