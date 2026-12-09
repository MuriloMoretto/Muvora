import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { DateRow } from '../components/DateRow';
import { NamePrompt } from '../components/NamePrompt';
import { HealthStatus } from '../components/HealthStatus';
import { Icon, LogoMark } from '../components/Icon';
import { Notice, noticeFromResult, type NoticeData } from '../components/Notice';
import { TaskCard } from '../components/TaskCard';
import { ActionSheet, Button, Card, EmptyState, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, radius, spacing } from '../constants/theme';
import { datesRepository } from '../db/datesRepository';
import { tasksRepository } from '../db/tasksRepository';
import { useReminderHealth } from '../hooks/useReminderHealth';
import { quickAction } from '../services/quickAction';
import { getUserName } from '../services/settings';
import { postponeTask, toggleTask } from '../services/taskActions';
import type { ImportantDate, Task } from '../types';
import { daysUntil, formatLongDate, greeting, nextOccurrence } from '../utils/date';
import { POSTPONE_OPTIONS, bucketOf, type PostponeKey } from '../utils/tasks';

const NOTICE_MS = 5000;

export default function Painel() {
  const router = useRouter();
  const { health, fixNext } = useReminderHealth();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [dates, setDates] = useState<ImportantDate[]>([]);
  const [postponing, setPostponing] = useState<Task | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [name, setName] = useState('');

  const load = useCallback(async () => {
    setTasks(await tasksRepository.list());
    setDates(await datesRepository.list());
    setName(await getUserName());
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  function flash(n: NoticeData | null) {
    setNotice(n);
    if (n) setTimeout(() => setNotice(null), NOTICE_MS);
  }

  if (tasks === null) {
    return <View style={styles.loading}><ActivityIndicator color={colors.primary} /></View>;
  }

  const now = new Date();
  const pending = tasks.filter((t) => !t.done);
  const overdue = pending.filter((t) => bucketOf(t, now) === 'overdue');
  const todayTasks = pending.filter((t) => bucketOf(t, now) === 'today');

  const rows = dates
    .map((item) => {
      const next = nextOccurrence(item.date, item.repeatsYearly);
      return next ? { item, next, days: daysUntil(next) } : null;
    })
    .filter((r): r is { item: ImportantDate; next: Date; days: number } => r !== null)
    .sort((a, b) => a.days - b.days);
  const todayDates = rows.filter((r) => r.days === 0);
  const upcoming = rows.filter((r) => r.days > 0).slice(0, 5);
  const in30 = rows.filter((r) => r.days <= 30).length;

  const goNew = (action: 'new-task' | 'new-date', path: '/tarefas' | '/datas') => {
    quickAction.set(action);
    router.navigate(path);
  };

  async function toggle(task: Task) {
    const { nextDue } = await toggleTask(task);
    if (nextDue) flash({ ok: true, text: 'Tarefa repetida: o prazo avançou para a próxima vez.' });
    await load();
  }

  async function postpone(key: string) {
    const task = postponing;
    setPostponing(null);
    if (!task) return;
    flash(noticeFromResult(await postponeTask(task, key as PostponeKey)));
    await load();
  }

  const empty = tasks.length === 0 && dates.length === 0;
  const todayCount = todayTasks.length + todayDates.length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={name ? `${greeting()}, ${name}!` : greeting()}
          subtitle={formatLongDate(now).replace(/^./, (c) => c.toUpperCase())}
          bottomSpace={56}
          right={<View style={styles.logo}><LogoMark size={34} /></View>}
        />

        <View style={styles.body}>
          <View style={styles.stats}>
            <Stat value={todayCount} label="Para hoje" tint={colors.primary} icon="sun" />
            <Stat value={overdue.length} label="Atrasadas" tint={overdue.length ? colors.danger : colors.faint} icon="clock" />
            <Stat value={in30} label="Datas em 30 dias" tint={colors.violet} icon="gift" />
          </View>

          {empty ? (
            <Card style={{ marginTop: spacing.md }}>
              <EmptyState
                icon="bell"
                title="Bem-vindo ao Muvora"
                text="Cadastre aniversários e datas importantes e o Muvora avisa você no dia, sem precisar abrir o app."
                actionLabel="Cadastrar primeira data"
                onAction={() => goNew('new-date', '/datas')}
              />
              <Button kind="secondary" icon="plus" label="Criar uma tarefa" onPress={() => goNew('new-task', '/tarefas')} />
            </Card>
          ) : (
            <View style={styles.actions}>
              <Button kind="secondary" icon="plus" label="Nova tarefa" onPress={() => goNew('new-task', '/tarefas')} style={{ flex: 1 }} />
              <Button kind="secondary" icon="gift" label="Nova data" onPress={() => goNew('new-date', '/datas')} style={{ flex: 1 }} />
            </View>
          )}

          {health ? (
            <View style={{ marginTop: spacing.md }}>
              <HealthStatus health={health} onFix={fixNext} onOpenSettings={() => router.navigate('/ajustes')} />
            </View>
          ) : null}

          {overdue.length > 0 && (
            <View>
              <SectionTitle title="Atrasadas" right={overdue.length > 3 ? 'Ver todas' : undefined} />
              <View style={styles.list}>
                {overdue.slice(0, 3).map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    onPress={() => { quickAction.set('overdue'); router.navigate('/tarefas'); }}
                    onToggle={() => toggle(t)}
                    onPostpone={() => setPostponing(t)}
                  />
                ))}
              </View>
            </View>
          )}

          {!empty && (
            <View>
              <SectionTitle title="Hoje" />
              {todayCount === 0 ? (
                <Card style={styles.quiet}>
                  <Icon name="check" size={18} color={colors.success} strokeWidth={2.6} />
                  <Text style={styles.quietText}>Nada marcado para hoje.</Text>
                </Card>
              ) : (
                <View style={styles.list}>
                  {todayDates.map(({ item, next, days }) => (
                    <DateRow key={`d${item.id}`} item={item} next={next} days={days} onPress={() => router.navigate('/datas')} />
                  ))}
                  {todayTasks.map((t) => (
                    <TaskCard
                      key={t.id}
                      task={t}
                      onPress={() => router.navigate('/tarefas')}
                      onToggle={() => toggle(t)}
                      onPostpone={() => setPostponing(t)}
                    />
                  ))}
                </View>
              )}
            </View>
          )}

          {upcoming.length > 0 && (
            <View>
              <SectionTitle title="Próximas datas" />
              <View style={styles.list}>
                {upcoming.map(({ item, next, days }) => (
                  <DateRow key={item.id} item={item} next={next} days={days} onPress={() => router.navigate('/datas')} />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {notice ? <View style={styles.noticeWrap}><Notice notice={notice} /></View> : null}

      <NamePrompt onSaved={setName} />

      <ActionSheet
        visible={postponing !== null}
        title="Adiar tarefa"
        options={POSTPONE_OPTIONS.map((o) => ({ key: o.key, label: o.label, icon: 'clock' as const }))}
        onSelect={postpone}
        onClose={() => setPostponing(null)}
      />
    </View>
  );
}

function Stat({ value, label, tint, icon }: { value: number; label: string; tint: string; icon: 'sun' | 'clock' | 'gift' }) {
  return (
    <Card style={styles.stat}>
      <Icon name={icon} size={18} color={tint} />
      <Text style={[styles.statValue, { color: tint === colors.faint ? colors.text : tint }]}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={2}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl * 2 },
  body: { paddingHorizontal: spacing.md },
  logo: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: -36 },
  stat: { flex: 1, padding: spacing.md - 2, gap: 2 },
  statValue: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  statLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  list: { gap: spacing.sm },
  quiet: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md },
  quietText: { color: colors.muted, fontSize: 14 },
  noticeWrap: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.lg },
});
