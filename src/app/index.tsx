import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ReminderHealthCard } from '../components/ReminderHealthCard';
import { Empty, Section } from '../components/Section';
import { colors, spacing } from '../constants/theme';
import { datesRepository } from '../db/datesRepository';
import { tasksRepository } from '../db/tasksRepository';
import { runNotificationTest } from '../services/notifications';
import type { ImportantDate, Task } from '../types';
import { daysLabel, daysUntil, formatDate, formatDateTime, nextOccurrence } from '../utils/date';

export default function Painel() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dates, setDates] = useState<ImportantDate[]>([]);

  useFocusEffect(
    useCallback(() => {
      tasksRepository.list().then(setTasks);
      datesRepository.list().then(setDates);
    }, []),
  );

  const pending = tasks.filter((t) => !t.done);
  const now = Date.now();
  const upcoming = dates
    .map((d) => ({ d, next: nextOccurrence(d.date, d.repeatsYearly) }))
    .filter((x): x is { d: ImportantDate; next: Date } => x.next !== null)
    .sort((a, b) => a.next.getTime() - b.next.getTime())
    .slice(0, 5);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ReminderHealthCard />
      <Section title="Tarefas pendentes">
        {pending.length === 0 ? <Empty text="Nada pendente. 🎉" /> : pending.map((t) => (
          <Text key={t.id} style={[styles.item, t.dueAt && new Date(t.dueAt).getTime() < now ? styles.overdue : null]}>
            • {t.title}{t.dueAt ? ` (${formatDateTime(t.dueAt)})${new Date(t.dueAt).getTime() < now ? ' — atrasada' : ''}` : ''}
          </Text>
        ))}
      </Section>
      <Section title="Próximos eventos">
        {upcoming.length === 0 ? <Empty text="Nenhum evento cadastrado." /> : upcoming.map(({ d, next }) => (
          <Text key={d.id} style={styles.item}>• {formatDate(next)} — {d.title} ({daysLabel(daysUntil(next)).toLowerCase()})</Text>
        ))}
      </Section>
      <Pressable
        style={styles.testButton}
        onPress={async () => Alert.alert('Teste de notificação', await runNotificationTest())}
      >
        <Text style={styles.testText}>🔔 Testar notificação (10 s)</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  item: { color: colors.text, paddingVertical: 2 },
  overdue: { color: colors.danger },
  testButton: {
    marginTop: spacing.md, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: colors.primary, alignItems: 'center',
  },
  testText: { color: colors.primary, fontWeight: '600' },
});
