export type Category = 'pessoal' | 'trabalho' | 'familia' | 'saude' | 'financas' | 'aniversario' | 'outros';

/** Prioridade de uma tarefa: 0 = normal, 1 = importante, 2 = urgente. */
export type Priority = 0 | 1 | 2;

/** Repetição de uma tarefa. Ao concluir uma tarefa que repete, o prazo avança para a próxima vez. */
export type Repeat = 'none' | 'daily' | 'weekly' | 'monthly';

export interface ImportantDate {
  id: number;
  title: string;
  /** Data de referência no formato ISO (YYYY-MM-DD). Em aniversários, a data de nascimento. */
  date: string;
  category: Category;
  /** Texto livre quando a categoria é "outros". */
  categoryOther: string | null;
  notes: string | null;
  repeatsYearly: boolean;
  /** Antecedência do lembrete, em dias (-1 = sem lembrete). */
  remindDaysBefore: number;
  /** Horário do lembrete, "HH:MM". */
  remindTime: string;
  /** Ids dos lembretes agendados (texto JSON ou um id simples, de versões antigas). */
  notificationId: string | null;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: Category;
  /** Texto livre quando a categoria é "outros". */
  categoryOther: string | null;
  /** Prazo em ISO 8601 (data e hora) ou null. */
  dueAt: string | null;
  done: boolean;
  /** Antecedência do lembrete, em minutos. */
  remindMinutesBefore: number;
  priority: Priority;
  repeat: Repeat;
  notificationId: string | null;
}

export type NewImportantDate = Omit<ImportantDate, 'id' | 'notificationId'>;
export type NewTask = Omit<Task, 'id' | 'notificationId' | 'done'>;
