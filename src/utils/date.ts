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

/**
 * Quando o lembrete de uma data importante deve tocar (às 9h, `remindDaysBefore`
 * dias antes), ou null se não houver lembrete futuro possível.
 * Em datas com repetição anual, se o lembrete deste ano já passou, usa o do ano seguinte.
 */
export function nextReminderTime(
  iso: string,
  repeatsYearly: boolean,
  remindDaysBefore: number,
  now = new Date(),
): Date | null {
  if (remindDaysBefore < 0) return null;
  const ref = parseISODate(iso);
  const at9 = (occ: Date) => {
    const when = new Date(occ);
    when.setDate(when.getDate() - remindDaysBefore);
    when.setHours(9, 0, 0, 0);
    return when;
  };
  if (!repeatsYearly) {
    const when = at9(ref);
    return when.getTime() > now.getTime() ? when : null;
  }
  for (let year = now.getFullYear(); year <= now.getFullYear() + 2; year++) {
    const when = at9(occurrenceInYear(ref, year));
    if (when.getTime() > now.getTime()) return when;
  }
  return null;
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
