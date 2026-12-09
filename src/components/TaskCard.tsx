import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITIES } from '../constants/categories';
import { colors, priorityColor, radius, shadow, spacing } from '../constants/theme';
import type { Task } from '../types';
import { categoryLabel } from '../utils/category';
import { formatDue, isOverdue } from '../utils/tasks';
import { Icon } from './Icon';
import { Pill } from './ui';

type Props = {
  task: Task;
  onPress: () => void;
  onToggle: () => void;
  /** Quando informado, mostra o botão Adiar. */
  onPostpone?: () => void;
};

export function TaskCard({ task, onPress, onToggle, onPostpone }: Props) {
  const overdue = isOverdue(task);
  const pColor = priorityColor[task.priority];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={[styles.bar, { backgroundColor: task.done ? colors.border : pColor }]} />
      <Pressable onPress={onToggle} hitSlop={10} style={[styles.check, task.done && styles.checkDone]}>
        {task.done ? <Icon name="check" size={15} color="#FFFFFF" strokeWidth={3} /> : null}
      </Pressable>
      <View style={styles.body}>
        <Text style={[styles.title, task.done && styles.titleDone]} numberOfLines={2}>{task.title}</Text>
        <View style={styles.meta}>
          {task.dueAt ? (
            <View style={styles.metaItem}>
              <Icon name="clock" size={13} color={overdue ? colors.danger : colors.muted} strokeWidth={2.3} />
              <Text style={[styles.metaText, overdue && { color: colors.danger, fontWeight: '700' }]}>
                {formatDue(task.dueAt)}
              </Text>
            </View>
          ) : null}
          {task.repeat !== 'none' ? <Icon name="repeat" size={13} color={colors.muted} strokeWidth={2.3} /> : null}
          {task.priority > 0 ? (
            <Pill label={PRIORITIES[task.priority].label} tone={task.priority === 2 ? 'danger' : 'warn'} icon="flag" />
          ) : null}
          <Pill label={categoryLabel(task.category, task.categoryOther)} />
        </View>
      </View>
      {onPostpone && !task.done ? (
        <Pressable onPress={onPostpone} hitSlop={8} style={styles.postpone}>
          <Text style={styles.postponeText}>Adiar</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, paddingRight: spacing.md,
    paddingLeft: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden', ...shadow,
  },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  check: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary },
  body: { flex: 1 },
  title: { fontSize: 16, color: colors.text, fontWeight: '700' },
  titleDone: { textDecorationLine: 'line-through', color: colors.faint },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm, marginTop: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: colors.muted },
  postpone: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.sm, backgroundColor: colors.primarySoft },
  postponeText: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
