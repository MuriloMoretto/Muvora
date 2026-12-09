import { useCallback, useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Notice, noticeFromResult, type NoticeData } from '../components/Notice';
import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { ActionSheet, EmptyState, Fab, FilterBar, ScreenHeader, SearchBar } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { tasksRepository } from '../db/tasksRepository';
import { cancelReminder, syncTaskReminder, type ReminderResult } from '../services/notifications';
import { quickAction } from '../services/quickAction';
import { postponeTask, toggleTask } from '../services/taskActions';
import type { NewTask, Task } from '../types';
import { POSTPONE_OPTIONS, bucketOf, type PostponeKey, type TaskBucket } from '../utils/tasks';

const NOTICE_MS = 6000;

type Filter = 'pendentes' | 'hoje' | 'atrasadas' | 'concluidas';

const BUCKET_TITLES: Record<TaskBucket, string> = {
  overdue: 'Atrasadas', today: 'Hoje', tomorrow: 'Amanhã', later: 'Próximos dias', none: 'Sem prazo',
};
const BUCKET_ORDER: TaskBucket[] = ['overdue', 'today', 'tomorrow', 'later', 'none'];

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Tarefas() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [filter, setFilter] = useState<Filter>('pendentes');
  const [query, setQuery] = useState('');
  const [postponing, setPostponing] = useState<Task | null>(null);

  const load = useCallback(async () => setTasks(await tasksRepository.list()), []);
  useFocusEffect(
    useCallback(() => {
      load();
      const action = quickAction.take('new-task', 'overdue');
      if (action === 'new-task') { setEditing(null); setFormOpen(true); }
      if (action === 'overdue') setFilter('atrasadas');
    }, [load]),
  );

  const now = new Date();
  const counts = useMemo(() => {
    const pending = tasks.filter((t) => !t.done);
    return {
      pendentes: pending.length,
      hoje: pending.filter((t) => bucketOf(t) === 'today').length,
      atrasadas: pending.filter((t) => bucketOf(t) === 'overdue').length,
      concluidas: tasks.length - pending.length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks]);

  const sections = useMemo(() => {
    const q = norm(query.trim());
    const visible = tasks.filter((t) => {
      if (q && !norm(`${t.title} ${t.description ?? ''}`).includes(q)) return false;
      if (filter === 'concluidas') return t.done;
      if (t.done) return false;
      if (filter === 'hoje') return bucketOf(t) === 'today';
      if (filter === 'atrasadas') return bucketOf(t) === 'overdue';
      return true;
    });
    if (filter === 'concluidas') return visible.length ? [{ title: 'Concluídas', data: visible }] : [];
    return BUCKET_ORDER
      .map((b) => ({ title: BUCKET_TITLES[b], data: visible.filter((t) => bucketOf(t) === b) }))
      .filter((s) => s.data.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, filter, query]);

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(t: Task) { setEditing(t); setFormOpen(true); }

  function showNotice(n: NoticeData | null) {
    setNotice(n);
    if (n) setTimeout(() => setNotice(null), NOTICE_MS);
  }
  const showResult = (r: ReminderResult) => showNotice(noticeFromResult(r));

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
    if (saved) showResult(await syncTaskReminder(saved));
    await load();
  }

  async function handleDelete(task: Task) {
    const fresh = await tasksRepository.get(task.id);
    await cancelReminder(fresh?.notificationId ?? null);
    await tasksRepository.remove(task.id);
    setFormOpen(false);
    await load();
  }

  async function toggle(task: Task) {
    const { nextDue } = await toggleTask(task);
    if (nextDue) showNotice({ ok: true, text: 'Tarefa repetida: o prazo avançou para a próxima vez.' });
    await load();
  }

  async function postpone(key: string) {
    const task = postponing;
    setPostponing(null);
    if (!task) return;
    showResult(await postponeTask(task, key as PostponeKey));
    await load();
  }

  const emptyText =
    query ? 'Nenhuma tarefa encontrada para essa busca.'
    : filter === 'concluidas' ? 'Você ainda não concluiu nenhuma tarefa.'
    : filter === 'atrasadas' ? 'Nenhuma tarefa atrasada.'
    : filter === 'hoje' ? 'Nada com prazo para hoje.'
    : 'Toque em + para criar a primeira tarefa.';

  return (
    <View style={styles.container}>
      <ScreenHeader title="Tarefas" subtitle={counts.pendentes === 1 ? '1 pendente' : `${counts.pendentes} pendentes`} bottomSpace={spacing.lg} />
      <SectionList
        sections={sections}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.controls}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar tarefa" />
            <FilterBar
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'pendentes', label: 'Pendentes', count: counts.pendentes },
                { value: 'hoje', label: 'Hoje', count: counts.hoje },
                { value: 'atrasadas', label: 'Atrasadas', count: counts.atrasadas },
                { value: 'concluidas', label: 'Concluídas', count: counts.concluidas },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="list"
            title={tasks.length === 0 ? 'Nenhuma tarefa ainda' : 'Nada por aqui'}
            text={emptyText}
            actionLabel={tasks.length === 0 ? 'Criar tarefa' : undefined}
            onAction={tasks.length === 0 ? openNew : undefined}
          />
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionTitle, section.title === 'Atrasadas' && { color: colors.danger }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item, section }) => (
          <View style={styles.item}>
            <TaskCard
              task={item}
              onPress={() => openEdit(item)}
              onToggle={() => toggle(item)}
              onPostpone={section.title === 'Atrasadas' || section.title === 'Hoje' ? () => setPostponing(item) : undefined}
            />
          </View>
        )}
      />

      {notice ? <View style={styles.noticeWrap}><Notice notice={notice} /></View> : null}
      <Fab onPress={openNew} label="Nova tarefa" />

      <ActionSheet
        visible={postponing !== null}
        title="Adiar tarefa"
        options={POSTPONE_OPTIONS.map((o) => ({ key: o.key, label: o.label, icon: 'clock' as const }))}
        onSelect={postpone}
        onClose={() => setPostponing(null)}
      />

      <TaskForm visible={formOpen} task={editing} onSave={handleSave} onDelete={handleDelete} onClose={() => setFormOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: 120 },
  controls: { gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: {
    fontSize: 13, fontWeight: '800', color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase',
    marginTop: spacing.md, marginBottom: spacing.sm,
  },
  item: { marginBottom: spacing.sm },
  noticeWrap: { position: 'absolute', left: spacing.md, right: spacing.md + 70, bottom: spacing.lg },
});
