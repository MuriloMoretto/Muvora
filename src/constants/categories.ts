import type { Category, Priority, Repeat } from '../types';

export const TASK_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'pessoal', label: 'Pessoal' },
  { value: 'familia', label: 'Família' },
  { value: 'trabalho', label: 'Trabalho' },
  { value: 'saude', label: 'Saúde' },
  { value: 'financas', label: 'Finanças' },
  { value: 'outros', label: 'Outros' },
];

export const DATE_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'aniversario', label: 'Aniversário' },
  { value: 'familia', label: 'Família' },
  { value: 'pessoal', label: 'Pessoal' },
  { value: 'trabalho', label: 'Trabalho' },
  { value: 'saude', label: 'Saúde' },
  { value: 'financas', label: 'Finanças' },
  { value: 'outros', label: 'Outros' },
];

export const ALL_CATEGORIES = DATE_CATEGORIES;

export const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 0, label: 'Normal' },
  { value: 1, label: 'Importante' },
  { value: 2, label: 'Urgente' },
];

export const REPEATS: { value: Repeat; label: string }[] = [
  { value: 'none', label: 'Não repete' },
  { value: 'daily', label: 'Todo dia' },
  { value: 'weekly', label: 'Toda semana' },
  { value: 'monthly', label: 'Todo mês' },
];
