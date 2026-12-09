import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../constants/theme';
import { isHealthy, type ReminderHealth } from '../services/reminderHealth';
import { Icon } from './Icon';
import { Button } from './ui';

/** O que ainda falta liberar, em linguagem simples. */
export function missingItems(h: ReminderHealth): string[] {
  const out: string[] = [];
  if (!h.notifications) out.push('notificações');
  if (h.exactAlarm === false) out.push('alarmes e lembretes');
  if (h.batteryOptimized === true) out.push('bateria sem restrição');
  return out;
}

type Props = { health: ReminderHealth; onFix: () => void; onOpenSettings: () => void };

/** Cartão do Painel: confirma que os lembretes estão prontos ou indica o que corrigir. */
export function HealthStatus({ health, onFix, onOpenSettings }: Props) {
  if (isHealthy(health)) {
    return (
      <Pressable onPress={onOpenSettings} style={[styles.card, styles.okCard]}>
        <View style={[styles.iconCircle, { backgroundColor: colors.successSoft }]}>
          <Icon name="shield" size={22} color={colors.success} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Lembretes prontos</Text>
          <Text style={styles.text}>Notificações, alarmes e bateria estão liberados neste aparelho.</Text>
        </View>
        <Icon name="chevron" size={18} color={colors.faint} />
      </Pressable>
    );
  }
  const missing = missingItems(health);
  return (
    <View style={[styles.card, styles.warnCard, { flexDirection: 'column', alignItems: 'stretch' }]}>
      <View style={styles.warnRow}>
        <View style={[styles.iconCircle, { backgroundColor: colors.warnSoft }]}>
          <Icon name="alert" size={22} color={colors.warn} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Os lembretes podem falhar</Text>
          <Text style={styles.text}>Falta liberar: {missing.join(', ')}.</Text>
        </View>
      </View>
      <Button label="Corrigir agora" kind="primary" small onPress={onFix} style={{ marginTop: spacing.sm }} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, ...shadow,
  },
  okCard: { borderColor: '#BBF7D0' },
  warnCard: { borderColor: '#FDE68A' },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '800', color: colors.text },
  text: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
});
