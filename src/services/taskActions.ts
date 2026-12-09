import { tasksRepository } from '../db/tasksRepository';
import type { Task } from '../types';
import { advanceDue } from '../utils/date';
import { postponedDue, type PostponeKey } from '../utils/tasks';
import { syncTaskReminder, type ReminderResult } from './notifications';

export type CompleteOutcome = { nextDue: Date | null; result: ReminderResult };

/**
 * Conclui (ou reabre) uma tarefa. Tarefa que repete não é concluída: o prazo avança
 * para a próxima vez e ela continua pendente.
 */
export async function toggleTask(task: Task): Promise<CompleteOutcome> {
  if (!task.done && task.repeat !== 'none' && task.dueAt) {
    const nextDue = advanceDue(task.dueAt, task.repeat);
    await tasksRepository.update(task.id, { dueAt: nextDue.toISOString() });
    const result = await syncTaskReminder((await tasksRepository.get(task.id)) ?? task);
    return { nextDue, result };
  }
  await tasksRepository.update(task.id, { done: !task.done });
  const result = await syncTaskReminder((await tasksRepository.get(task.id)) ?? task);
  return { nextDue: null, result };
}

/** Adia uma tarefa. Se o lembrete cairia no passado, ele passa a tocar no horário do prazo. */
export async function postponeTask(task: Task, key: PostponeKey): Promise<ReminderResult> {
  const due = postponedDue(task, key);
  const reminderAt = due.getTime() - task.remindMinutesBefore * 60_000;
  await tasksRepository.update(task.id, {
    dueAt: due.toISOString(),
    remindMinutesBefore: reminderAt <= Date.now() ? 0 : task.remindMinutesBefore,
  });
  return syncTaskReminder((await tasksRepository.get(task.id)) ?? task);
}
