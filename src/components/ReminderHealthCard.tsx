import { useCallback, useState } from 'react';
import { AppState, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Platform } from 'react-native';
import { colors, spacing } from '../constants/theme';
import { refreshAllReminders } from '../services/notifications';
import {
  getReminderHealth, isHealthy, openAppSettings, requestBatteryExemption, requestExactAlarm,
  type ReminderHealth,
} from '../services/reminderHealth';
import { getGuaranteedDelivery, setGuaranteedDelivery } from '../services/settings';

/** Mostra se o celular está configurado para o lembrete chegar na hora, com um botão para corrigir cada item. */
export function ReminderHealthCard() {
  const [health, setHealth] = useState<ReminderHealth | null>(null);
  const [guaranteed, setGuaranteed] = useState(true);

  const load = useCallback(async () => {
    setHealth(await getReminderHealth());
    setGuaranteed(await getGuaranteedDelivery());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => {});
      // Ao voltar das telas do sistema, atualiza o estado.
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') load().catch(() => {});
      });
      return () => sub.remove();
    }, [load]),
  );

  if (!health) return null;
  const ok = isHealthy(health);

  const fix = async (action: () => Promise<void>) => {
    await action();
    await load();
  };

  const toggleGuaranteed = async (value: boolean) => {
    setGuaranteed(value);
    await setGuaranteedDelivery(value);
    await refreshAllReminders().catch(() => {});
  };

  return (
    <View style={[styles.card, ok ? styles.ok : styles.warn]}>
      <Text style={styles.title}>{ok ? '✅ Lembretes configurados' : '⚠️ Lembretes podem falhar'}</Text>
      <Row label="Notificações" good={health.notifications} fixText="Ativar" onFix={() => fix(openAppSettings)} />
      {health.exactAlarm !== null && (
        <Row label="Alarmes e lembretes" good={health.exactAlarm} fixText="Permitir" onFix={() => fix(requestExactAlarm)} />
      )}
      {health.batteryOptimized !== null && (
        <Row label="Bateria sem restrição" good={!health.batteryOptimized} fixText="Liberar" onFix={() => fix(requestBatteryExemption)} />
      )}
      {Platform.OS === 'android' && (
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Entrega garantida</Text>
            <Text style={styles.hint}>Usa alarme do sistema. Mostra um ícone de alarme na barra de status.</Text>
          </View>
          <Switch value={guaranteed} onValueChange={toggleGuaranteed} />
        </View>
      )}
    </View>
  );
}

function Row({ label, good, fixText, onFix }: { label: string; good: boolean; fixText: string; onFix: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{good ? '✓' : '✗'} {label}</Text>
      {!good && (
        <Pressable style={styles.btn} onPress={onFix}>
          <Text style={styles.btnText}>{fixText}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, borderRadius: 12, marginBottom: spacing.md },
  ok: { backgroundColor: '#DCFCE7' },
  warn: { backgroundColor: '#FEF3C7' },
  title: { fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.sm, gap: spacing.sm },
  label: { color: colors.text },
  hint: { color: colors.muted, fontSize: 12 },
  btn: { backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600' },
});
