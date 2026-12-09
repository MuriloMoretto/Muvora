/** Converte "YYYY-MM-DD" em Date local (evita deslocamento de fuso). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Mesmo dia e mês de `ref` no ano `year`. 29/02 em ano não bissexto vira 28/02. */
export function occurrenceInYear(ref: Date, year: number): Date {
  const month = ref.getMonth();
  let day = ref.getDate();
  if (month === 1 && day === 29 && !isLeapYear(year)) day = 28;
  return new Date(year, month, day);
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Próxima ocorrência de uma data (hoje conta), considerando repetição anual. */
export function nextOccurrence(iso: string, repeatsYearly: boolean, from = new Date()): Date | null {
  const ref = parseISODate(iso);
  const today = startOfDay(from);
  if (!repeatsYearly) return ref >= today ? ref : null;
  const candidate = occurrenceInYear(ref, today.getFullYear());
  return candidate >= today ? candidate : occurrenceInYear(ref, today.getFullYear() + 1);
}

/** Dias inteiros de hoje até `target` (negativo se já passou). */
export function daysUntil(target: Date, from = new Date()): number {
  return Math.round((startOfDay(target).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

/** "Hoje", "Amanhã", "em 12 dias", "há 3 dias". */
export function daysLabel(days: number): string {
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Amanhã';
  if (days === -1) return 'Ontem';
  return days > 0 ? `em ${days} dias` : `há ${-days} dias`;
}

/** "HH:MM" -> [hora, minuto]; valores inválidos viram 09:00. */
export function parseTime(hhmm: string): [number, number] {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) return [9, 0];
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? [h, min] : [9, 0];
}

export function toTimeString(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Date de hoje com o horário "HH:MM" (usado nos seletores de hora). */
export function timeToDate(hhmm: string): Date {
  const [h, m] = parseTime(hhmm);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

export type ReminderSlot = {
  /** Quando o aviso deve tocar. */
  when: Date;
  /** Dia da data importante a que o aviso se refere. */
  occurrence: Date;
};

/**
 * Próximos avisos de uma data importante (no horário `hhmm`, `remindDaysBefore` dias antes).
 * Datas únicas têm no máximo um aviso. Datas com repetição anual devolvem até `count`
 * avisos futuros, um por ano, para que continuem chegando mesmo que o app não seja aberto.
 */
export function reminderSlots(
  iso: string,
  repeatsYearly: boolean,
  remindDaysBefore: number,
  hhmm: string,
  now = new Date(),
  count = 5,
): ReminderSlot[] {
  if (remindDaysBefore < 0) return [];
  const [h, m] = parseTime(hhmm);
  const ref = parseISODate(iso);
  const slotFor = (occurrence: Date): ReminderSlot => {
    const when = new Date(occurrence);
    when.setDate(when.getDate() - remindDaysBefore);
    when.setHours(h, m, 0, 0);
    return { when, occurrence };
  };
  if (!repeatsYearly) {
    const slot = slotFor(ref);
    return slot.when.getTime() > now.getTime() ? [slot] : [];
  }
  const slots: ReminderSlot[] = [];
  for (let year = now.getFullYear(); slots.length < count && year <= now.getFullYear() + count + 1; year++) {
    const slot = slotFor(occurrenceInYear(ref, year));
    if (slot.when.getTime() > now.getTime()) slots.push(slot);
  }
  return slots;
}

/** Idade (ou tempo de casados, etc.) que a data completa em `occurrence`. */
export function ageAt(iso: string, occurrence: Date): number {
  return occurrence.getFullYear() - parseISODate(iso).getFullYear();
}

/** Avança o prazo de uma tarefa repetida até a primeira vez depois de `now`. */
export function advanceDue(dueIso: string, repeat: 'daily' | 'weekly' | 'monthly', now = new Date()): Date {
  const due = new Date(dueIso);
  const step = (d: Date): Date => {
    const n = new Date(d);
    if (repeat === 'daily') n.setDate(n.getDate() + 1);
    else if (repeat === 'weekly') n.setDate(n.getDate() + 7);
    else {
      // Mensal: mantém o dia; em meses mais curtos usa o último dia do mês.
      const day = d.getDate();
      n.setDate(1);
      n.setMonth(n.getMonth() + 1);
      const last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
      n.setDate(Math.min(day, last));
    }
    return n;
  };
  let next = step(due);
  let guard = 0;
  while (next.getTime() <= now.getTime() && guard++ < 5000) next = step(next);
  return next;
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export { startOfDay };

/** "Bom dia", "Boa tarde" ou "Boa noite". */
export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 5) return 'Boa madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** "quarta-feira, 9 de dezembro" */
export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "14:30" a partir de uma data ISO 8601. */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

/** "02 de dezembro de 2026" */
export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

/** "ter., 02 dez., 14:30" a partir de uma data ISO 8601. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}
