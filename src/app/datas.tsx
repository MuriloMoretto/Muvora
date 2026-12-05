import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { DateForm } from '../components/DateForm';
import { Notice, noticeFromResult, type NoticeData } from '../components/Notice';
import { Empty } from '../components/Section';
import { colors, spacing } from '../constants/theme';
import { datesRepository } from '../db/datesRepository';
import { cancelReminder, syncDateReminder, type ReminderResult } from '../services/notifications';
import type { ImportantDate, NewImportantDate } from '../types';
import { categoryLabel } from '../utils/category';
import { daysLabel, daysUntil, formatFullDate, nextOccurrence, parseISODate } from '../utils/date';

const NOTICE_MS = 6000;

type Row = { item: ImportantDate; next: Date | null; days: number };

export default function Datas() {
  const [items, setItems] = useState<ImportantDate[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ImportantDate | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);

  const load = useCallback(async () => setItems(await datesRepository.list()), []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Próximas primeiro (da mais perto para a mais longe); as que já passaram vão para o fim.
  const rows = useMemo<Row[]>(() => {
    const all = items.map((item) => {
      const next = nextOccurrence(item.date, item.repeatsYearly);
      const days = daysUntil(next ?? parseISODate(item.date));
      return { item, next, days };
    });
    const upcoming = all.filter((r) => r.next !== null).sort((a, b) => a.days - b.days);
    const past = all.filter((r) => r.next === null).sort((a, b) => b.days - a.days);
    return [...upcoming, ...past];
  }, [items]);

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(d: ImportantDate) { setEditing(d); setFormOpen(true); }

  function showNotice(result: ReminderResult) {
    const n = noticeFromResult(result);
    setNotice(n);
    if (n) setTimeout(() => setNotice(null), NOTICE_MS);
  }

  async function handleSave(data: NewImportantDate) {
    let id: number;
    if (editing) {
      id = editing.id;
      await datesRepository.update(id, data);
    } else {
      id = await datesRepository.create(data);
    }
    const saved = await datesRepository.get(id);
    setFormOpen(false);
    if (saved) showNotice(await syncDateReminder(saved));
    await load();
  }

  async function handleDelete(d: ImportantDate) {
    const fresh = await datesRepository.get(d.id);
    await cancelReminder(fresh?.notificationId ?? null);
    await datesRepository.remove(d.id);
    setFormOpen(false);
    await load();
  }

  return (
    <View style={styles.container}>
      <Notice notice={notice} />
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r.item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Empty text="Nenhuma data ainda. Toque em + para cadastrar aniversários e eventos." />}
        renderItem={({ item: { item, next, days } }) => {
          const shown = next ?? parseISODate(item.date);
          const past = next === null;
          return (
            <Pressable style={[styles.card, past && styles.cardPast]} onPress={() => openEdit(item)}>
              <View style={styles.badge}>
                <Text style={styles.badgeDay}>{String(shown.getDate()).padStart(2, '0')}</Text>
                <Text style={styles.badgeMonth}>
                  {shown.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()}
                </Text>
              </View>
              <View style={styles.cardText}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={[styles.meta, !past && days <= 7 && styles.soon]}>
                  {daysLabel(days)}
                  {past ? ` · ${formatFullDate(shown)}` : ''}
                </Text>
                <Text style={styles.meta}>
                  {categoryLabel(item.category, item.categoryOther)}
                  {item.repeatsYearly ? ' · 🔁 todo ano' : ''}
                  {item.remindDaysBefore >= 0 ? ' · 🔔' : ''}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable style={styles.fab} onPress={openNew} accessibilityLabel="Nova data">
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <DateForm
        visible={formOpen}
        item={editing}
        onSave={handleSave}
        onDelete={handleDelete}
        onClose={() => setFormOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, paddingBottom: 96, gap: spacing.sm },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md,
    backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
  },
  cardPast: { opacity: 0.6 },
  badge: {
    width: 52, height: 52, borderRadius: 12, backgroundColor: '#EEF2FF',
    alignItems: 'center', justifyContent: 'center',
  },
  badgeDay: { fontSize: 20, fontWeight: '700', color: colors.primary, lineHeight: 22 },
  badgeMonth: { fontSize: 11, fontWeight: '600', color: colors.primary },
  cardText: { flex: 1 },
  title: { fontSize: 16, color: colors.text, fontWeight: '500' },
  meta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  soon: { color: colors.primary, fontWeight: '600' },
  fab: {
    position: 'absolute', right: spacing.lg, bottom: spacing.lg, width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontSize: 30, lineHeight: 32 },
});
