/** Opções de antecedência do lembrete de tarefas (em minutos). */
export const REMINDER_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'No horário' },
  { value: 15, label: '15 min antes' },
  { value: 30, label: '30 min antes' },
  { value: 60, label: '1 h antes' },
  { value: 1440, label: '1 dia antes' },
];
