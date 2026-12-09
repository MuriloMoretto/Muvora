import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';
import { TimeField } from '../components/FormModal';
import { Icon, type IconName } from '../components/Icon';
import { Button, Card, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, radius, spacing } from '../constants/theme';
import { useReminderHealth } from '../hooks/useReminderHealth';
import { refreshAllReminders, runNotificationTest, type TestReport } from '../services/notifications';
import {
  openAppSettings, requestBatteryExemption, requestExactAlarm,
} from '../services/reminderHealth';
import {
  getDefaultDateTime, getGuaranteedDelivery, getUserName, setDefaultDateTime, setGuaranteedDelivery, setUserName,
} from '../services/settings';

export default function Ajustes() {
  const { health, reload } = useReminderHealth();
  const [guaranteed, setGuaranteed] = useState(true);
  const [defaultTime, setDefaultTime] = useState('09:00');
  const [name, setName] = useState('');
  const [report, setReport] = useState<TestReport | null>(null);
  const [testing, setTesting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getGuaranteedDelivery().then(setGuaranteed);
      getDefaultDateTime().then(setDefaultTime);
      getUserName().then(setName);
    }, []),
  );

  async function toggleGuaranteed(value: boolean) {
    setGuaranteed(value);
    await setGuaranteedDelivery(value);
    await refreshAllReminders().catch(() => {});
  }

  async function changeTime(value: string) {
    setDefaultTime(value);
    await setDefaultDateTime(value);
  }

  async function test() {
    setTesting(true);
    setReport(await runNotificationTest());
    setTesting(false);
    reload();
  }

  const fix = (action: () => Promise<void>) => async () => {
    await action();
    await reload();
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Ajustes" subtitle="Lembretes e informações do app" />

        <View style={styles.body}>
          <SectionTitle title="Lembretes neste aparelho" />
          <Card style={styles.group}>
            {health ? (
              <>
                <StatusRow
                  icon="bell"
                  label="Notificações"
                  ok={health.notifications}
                  okText="Permitidas"
                  badText="Negadas. O Muvora não consegue avisar."
                  onFix={fix(openAppSettings)}
                />
                {health.exactAlarm !== null && (
                  <StatusRow
                    icon="clock"
                    label="Alarmes e lembretes"
                    ok={health.exactAlarm}
                    okText="Permitido: avisos no minuto exato"
                    badText="Não permitido: avisos podem atrasar"
                    onFix={fix(requestExactAlarm)}
                  />
                )}
                {health.batteryOptimized !== null && (
                  <StatusRow
                    icon="shield"
                    label="Bateria sem restrição"
                    ok={!health.batteryOptimized}
                    okText="Liberada: avisos mesmo com o app fechado"
                    badText="Restrita: o celular pode bloquear avisos"
                    onFix={fix(requestBatteryExemption)}
                    last
                  />
                )}
              </>
            ) : (
              <Text style={styles.muted}>Verificação indisponível neste ambiente.</Text>
            )}
          </Card>

          <SectionTitle title="Preferências" />
          <Card style={styles.group}>
            <View style={styles.prefBlock}>
              <Text style={styles.prefTitle}>Seu nome</Text>
              <Text style={[styles.prefText, { marginBottom: spacing.sm }]}>Aparece na saudação do Painel.</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                onEndEditing={() => setUserName(name)}
                placeholder="Como podemos te chamar?"
                placeholderTextColor={colors.faint}
                autoCapitalize="words"
                maxLength={30}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.prefRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.prefTitle}>Entrega garantida</Text>
                <Text style={styles.prefText}>
                  Agenda os avisos como alarmes do sistema, que o Android não adia. Mostra um pequeno ícone de alarme na barra de status.
                </Text>
              </View>
              <Switch
                value={guaranteed}
                onValueChange={toggleGuaranteed}
                trackColor={{ true: colors.primary, false: colors.border }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.divider} />
            <View>
              <Text style={styles.prefTitle}>Horário padrão dos avisos de datas</Text>
              <Text style={[styles.prefText, { marginBottom: spacing.sm }]}>
                Vale para datas novas. Cada data pode ter o seu próprio horário.
              </Text>
              <TimeField value={defaultTime} onChange={changeTime} />
            </View>
          </Card>

          <SectionTitle title="Testar notificação" />
          <Card>
            <Text style={styles.prefText}>
              Envia uma notificação em 10 segundos para confirmar que tudo funciona. Depois de tocar, minimize o app e aguarde.
            </Text>
            <Button
              label={testing ? 'Agendando...' : 'Enviar notificação de teste'}
              icon="bell"
              disabled={testing}
              onPress={test}
              style={{ marginTop: spacing.md }}
            />
            {report && (
              <View style={styles.report}>
                {report.map((r) => (
                  <View key={r.label} style={styles.reportRow}>
                    <View style={[styles.dot, { backgroundColor: r.ok === null ? colors.faint : r.ok ? colors.success : colors.danger }]} />
                    <Text style={styles.reportText}>
                      <Text style={styles.reportLabel}>{r.label}: </Text>
                      {r.value}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </Card>

          <SectionTitle title="Sobre" />
          <Card style={{ gap: spacing.xs }}>
            <Text style={styles.prefTitle}>Muvora</Text>
            <Text style={styles.prefText}>Sua agenda inteligente. Versão {Constants.expoConfig?.version ?? ''}</Text>
            <Text style={styles.prefText}>Os dados ficam só neste aparelho e os lembretes funcionam sem internet.</Text>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

function StatusRow({
  icon, label, ok, okText, badText, onFix, last,
}: { icon: IconName; label: string; ok: boolean; okText: string; badText: string; onFix: () => void; last?: boolean }) {
  return (
    <View style={[styles.statusRow, !last && styles.statusDivider]}>
      <View style={[styles.statusIcon, { backgroundColor: ok ? colors.successSoft : colors.warnSoft }]}>
        <Icon name={ok ? 'check' : icon} size={18} color={ok ? colors.success : colors.warn} strokeWidth={2.4} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.prefTitle}>{label}</Text>
        <Text style={styles.prefText}>{ok ? okText : badText}</Text>
      </View>
      {!ok && <Button label="Corrigir" kind="secondary" small onPress={onFix} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl * 2 },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  group: { padding: 0, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  muted: { color: colors.muted, paddingVertical: spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  statusDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  statusIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  prefRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  prefTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  prefText: { fontSize: 13, color: colors.muted, lineHeight: 18, marginTop: 2 },
  prefBlock: { paddingVertical: spacing.sm },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md,
    paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.background,
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  report: { marginTop: spacing.md, padding: spacing.md, backgroundColor: colors.background, borderRadius: radius.sm, gap: 6 },
  reportRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  reportText: { flex: 1, fontSize: 13, color: colors.textSoft, lineHeight: 19 },
  reportLabel: { fontWeight: '700', color: colors.text },
});
