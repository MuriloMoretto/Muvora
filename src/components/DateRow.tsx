import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../constants/theme';
import type { ImportantDate } from '../types';
import { categoryLabel } from '../utils/category';
import { ageAt, daysLabel, parseISODate } from '../utils/date';
import { DateBadge, Pill } from './ui';

type Props = { item: ImportantDate; next: Date | null; days: number; onPress: () => void };

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function DateRow({ item, next, days, onPress }: Props) {
  const shown = next ?? parseISODate(item.date);
  const upcoming = next !== null;
  const soon = upcoming && days <= 1;
  const age = item.category === 'aniversario' && next ? ageAt(item.date, next) : 0;
  const subtitle = [
    categoryLabel(item.category, item.categoryOther),
    age > 0 ? `${days === 0 ? 'faz' : 'fará'} ${age} ${age === 1 ? 'ano' : 'anos'}` : null,
  ].filter(Boolean).join(' · ');
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.9 }]}>
      <DateBadge day={shown.getDate()} month={MONTHS[shown.getMonth()]} tone={!upcoming ? 'muted' : soon ? 'accent' : 'primary'} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
      </View>
      {upcoming ? (
        <Pill label={daysLabel(days)} tone={soon ? 'warn' : days <= 7 ? 'primary' : 'neutral'} />
      ) : (
        <Pill label="Já passou" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md - 4,
    backgroundColor: colors.surface, borderRadius: radius.md, ...shadow,
  },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
