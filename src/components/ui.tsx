import { useState, type ReactNode } from 'react';
import {
  Modal, Platform, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, radius, shadow, spacing } from '../constants/theme';
import { Icon, type IconName } from './Icon';

/**
 * Fundo em degradê (indigo para violeta) desenhado com SVG.
 * O SVG recebe o tamanho medido do contêiner (em pixels): com tamanho em porcentagem ele não
 * preenchia o cabeçalho no Android. A cor sólida de fundo garante leitura mesmo antes da medição.
 */
export function Gradient({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  return (
    <View
      style={[{ overflow: 'hidden', backgroundColor: colors.primary }, style]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((prev) => (prev && prev.w === width && prev.h === height ? prev : { w: width, h: height }));
      }}
    >
      {size ? (
        <Svg
          width={size.w}
          height={size.h}
          style={[styles.gradientSvg, Platform.OS === 'web' ? { zIndex: -1 } : null]}
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="muvoraGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primary} />
              <Stop offset="1" stopColor={colors.violet} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={size.w} height={size.h} fill="url(#muvoraGrad)" />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

/** Cabeçalho das telas principais: degradê, título e uma linha de apoio. */
export function ScreenHeader({
  title, subtitle, right, children, bottomSpace = spacing.lg,
}: { title: string; subtitle?: string; right?: ReactNode; children?: ReactNode; bottomSpace?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <Gradient style={[styles.header, { paddingTop: insets.top + spacing.md, paddingBottom: bottomSpace }]}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{title}</Text>
          {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </Gradient>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type PillTone = 'neutral' | 'primary' | 'success' | 'warn' | 'danger';
const pillColors: Record<PillTone, { bg: string; fg: string }> = {
  neutral: { bg: '#F1F5F9', fg: colors.muted },
  primary: { bg: colors.primarySoft, fg: colors.primary },
  success: { bg: colors.successSoft, fg: colors.success },
  warn: { bg: colors.warnSoft, fg: colors.warn },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
};

export function Pill({ label, tone = 'neutral', icon }: { label: string; tone?: PillTone; icon?: IconName }) {
  const c = pillColors[tone];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      {icon ? <Icon name={icon} size={12} color={c.fg} strokeWidth={2.4} /> : null}
      <Text style={[styles.pillText, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

type ButtonKind = 'primary' | 'secondary' | 'danger' | 'ghost';

export function Button({
  label, onPress, icon, kind = 'primary', disabled, style, small,
}: {
  label: string; onPress: () => void; icon?: IconName; kind?: ButtonKind; disabled?: boolean;
  style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const fg = kind === 'primary' ? '#FFFFFF' : kind === 'danger' ? colors.danger : colors.primary;
  const box: ViewStyle =
    kind === 'primary' ? { backgroundColor: colors.primary }
    : kind === 'secondary' ? { backgroundColor: colors.primarySoft }
    : kind === 'danger' ? { backgroundColor: colors.dangerSoft }
    : { backgroundColor: 'transparent' };
  const textStyle: TextStyle = { color: fg, fontSize: small ? 14 : 15, fontWeight: '700' };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button, small && styles.buttonSmall, box, pressed && { opacity: 0.8 }, disabled && { opacity: 0.5 }, style,
      ]}
    >
      {icon ? <Icon name={icon} size={small ? 16 : 18} color={fg} strokeWidth={2.3} /> : null}
      <Text style={textStyle}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, right }: { title: string; right?: string }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right ? <Text style={styles.sectionRight}>{right}</Text> : null}
    </View>
  );
}

/** Estado vazio com ícone, texto e uma ação opcional. */
export function EmptyState({
  icon, title, text, actionLabel, onAction,
}: { icon: IconName; title: string; text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyCircle}>
        <Icon name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      {actionLabel && onAction ? <Button label={actionLabel} icon="plus" onPress={onAction} style={{ marginTop: spacing.md }} /> : null}
    </View>
  );
}

export function SearchBar({
  value, onChangeText, placeholder,
}: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <Icon name="search" size={18} color={colors.faint} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        autoCorrect={false}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10}>
          <Icon name="x" size={16} color={colors.faint} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Filtro em segmentos: cada opção mostra a quantidade em cima e o nome embaixo. */
export function FilterBar<T extends string>({
  options, value, onChange,
}: { options: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segments}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segment, active && styles.segmentActive]}>
            {o.count !== undefined ? (
              <Text style={[styles.segmentCount, active && styles.segmentTextActive]}>{o.count}</Text>
            ) : null}
            <Text style={[styles.segmentLabel, active && styles.segmentTextActive]} numberOfLines={1}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Fab({ onPress, label }: { onPress: () => void; label: string }) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.fab, { bottom: spacing.lg + Math.min(insets.bottom, 8) }, pressed && { opacity: 0.85 }]}
    >
      <Gradient style={styles.fabInner}>
        <Icon name="plus" size={28} color="#FFFFFF" strokeWidth={2.6} />
      </Gradient>
    </Pressable>
  );
}

/** Folha de opções que sobe de baixo (usada, por exemplo, para adiar uma tarefa). */
export function ActionSheet({
  visible, title, options, onSelect, onClose,
}: {
  visible: boolean; title: string;
  options: { key: string; label: string; icon?: IconName }[];
  onSelect: (key: string) => void; onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: spacing.md + insets.bottom }]} onPress={() => {}}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>{title}</Text>
          {options.map((o) => (
            <Pressable key={o.key} style={styles.sheetOption} onPress={() => onSelect(o.key)}>
              {o.icon ? <Icon name={o.icon} size={20} color={colors.primary} /> : null}
              <Text style={styles.sheetOptionText}>{o.label}</Text>
            </Pressable>
          ))}
          <Button label="Cancelar" kind="ghost" onPress={onClose} style={{ marginTop: spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Calendário em miniatura com o dia e o mês de uma data. */
export function DateBadge({ day, month, tone = 'primary' }: { day: number; month: string; tone?: 'primary' | 'accent' | 'muted' }) {
  const bg = tone === 'accent' ? colors.warnSoft : tone === 'muted' ? '#F1F5F9' : colors.primarySoft;
  const fg = tone === 'accent' ? colors.warn : tone === 'muted' ? colors.muted : colors.primary;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeDay, { color: fg }]}>{day}</Text>
      <Text style={[styles.badgeMonth, { color: fg }]}>{month}</Text>
    </View>
  );
}

/** Hook simples para abrir/fechar a folha de opções. */
export function useToggle(initial = false): [boolean, () => void, () => void] {
  const [v, setV] = useState(initial);
  return [v, () => setV(true), () => setV(false)];
}

const styles = StyleSheet.create({
  gradientSvg: { position: 'absolute', top: 0, left: 0 },
  header: { paddingHorizontal: spacing.md, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  headerSubtitle: { color: '#E0E7FF', fontSize: 14, marginTop: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, ...shadow },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill,
  },
  pillText: { fontSize: 12, fontWeight: '700' },
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    paddingVertical: 13, paddingHorizontal: spacing.lg, borderRadius: radius.md,
  },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: radius.sm },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: spacing.sm, marginTop: spacing.lg },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase' },
  sectionRight: { fontSize: 13, color: colors.faint },
  empty: { alignItems: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.lg },
  emptyCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: spacing.md },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: spacing.xs, lineHeight: 20 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surface,
    borderRadius: radius.md, paddingHorizontal: spacing.md, height: 46, ...shadow,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 0 },
  segments: { flexDirection: 'row', gap: 6, backgroundColor: colors.surface, padding: 5, borderRadius: radius.md, ...shadow },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.sm, gap: 1 },
  segmentActive: { backgroundColor: colors.primary },
  segmentCount: { fontSize: 17, fontWeight: '800', color: colors.text },
  segmentLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  segmentTextActive: { color: '#FFFFFF' },
  fab: { position: 'absolute', right: spacing.lg, width: 58, height: 58, borderRadius: 29, ...shadow, elevation: 6 },
  fabInner: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.md },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.md },
  sheetTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  sheetOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
  sheetOptionText: { fontSize: 16, color: colors.text },
  badge: { width: 52, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  badgeDay: { fontSize: 20, fontWeight: '800', lineHeight: 22 },
  badgeMonth: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
});
