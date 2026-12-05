import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Notice, noticeFromResult, type NoticeData } from '../components/Notice';
import { Empty } from '../components/Section';
import { TaskForm } from '../components/TaskForm';
import { colors, spacing } from '../constants/theme';
import { tasksRepository } from '../db/tasksRepository';
import { cancelReminder, syncTaskReminder, type ReminderResult } from '../services/notifications';
import type { NewTask, Task } from '../types';
import { categoryLabel } from '../utils/category';
import { formatDateTime } from '../utils/date';

const NOTICE_MS = 6000;

export default function Tarefas() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);

  const load = useCallback(async () => setTasks(await tasksRepository.list()), []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(t: Task) { setEditing(t); setFormOpen(true); }

  function showNotice(result: ReminderResult) {
    const n = noticeFromResult(result);
    setNotice(n);
    if (n) setTimeout(() => setNotice(null), NOTICE_MS);
  }

  async function handleSave(data: NewTask) {
    let id: number;
    if (editing) {
      id = editing.id;
      await tasksRepository.update(id, data);
    } else {
      id = await tasksRepository.create(data);
    }
    const saved = await tasksRepository.get(id);
    setFormOpen(false);
    if (saved) showNotice(await syncTaskReminder(saved));
    await load();
  }

  async function handleDelete(task: Task) {
    const fresh = await tasksRepository.get(task.id);
    await cancelReminder(fresh?.notificationId ?? null);
    await tasksRepository.remove(task.id);
    setFormOpen(false);
    await load();
  }

  async function toggleDone(task: Task) {
    await tasksRepository.update(task.id, { done: !task.done });
    const updated = await tasksRepository.get(task.id);
    if (updated) await syncTaskReminder(updated);
    await load();
  }

  return (
    <View style={styles.container}>
      <Notice notice={notice} />
      <FlatList
        data={tasks}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Empty text="Nenhuma tarefa ainda. Toque em + para criar a primeira." />}
        renderItem={({ item }) => {
          const overdue = !item.done && item.dueAt !== null && new Date(item.dueAt) < new Date();
          return (
            <Pressable style={styles.card} onPress={() => openEdit(item)}>
              <Pressable onPress={() => toggleDone(item)} hitSlop={10} style={[styles.check, item.done && styles.checkDone]}>
                {item.done && <Text style={styles.checkMark}>✓</Text>}
              </Pressable>
              <View style={styles.cardText}>
                <Text style={[styles.title, item.done && styles.titleDone]}>{item.title}</Text>
                <Text style={[styles.meta, overdue && styles.overdue]}>
                  {categoryLabel(item.category, item.categoryOther)}
                  {item.dueAt ? ` · ${formatDateTime(item.dueAt)}` : ''}
                  {overdue ? ' · atrasada' : ''}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable style={styles.fab} onPress={openNew} accessibilityLabel="Nova tarefa">
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <TaskForm
        visible={formOpen}
        task={editing}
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
  check: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary },
  checkMark: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  cardText: { flex: 1 },
  title: { fontSize: 16, color: colors.text, fontWeight: '500' },
  titleDone: { textDecorationLine: 'line-through', color: colors.muted },
  meta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  overdue: { color: colors.danger },
  fab: {
    position: 'absolute', right: spacing.lg, bottom: spacing.lg, width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontSize: 30, lineHeight: 32 },
});
