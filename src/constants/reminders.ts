/** Opções de antecedência do lembrete de tarefas (em minutos). */
export const REMINDER_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'No horário' },
  { value: 15, label: '15 min antes' },
  { value: 30, label: '30 min antes' },
  { value: 60, label: '1 h antes' },
  { value: 1440, label: '1 dia antes' },
];

/** Opções de antecedência do lembrete de datas importantes (em dias). */
export const DATE_REMINDER_OPTIONS: { value: number; label: string }[] = [
  { value: -1, label: 'Sem lembrete' },
  { value: 0, label: 'No dia' },
  { value: 1, label: '1 dia antes' },
  { value: 2, label: '2 dias antes' },
  { value: 3, label: '3 dias antes' },
  { value: 7, label: '1 semana antes' },
  { value: 14, label: '2 semanas antes' },
];

/** Horário padrão dos lembretes de datas. */
export const DEFAULT_DATE_TIME = '09:00';
