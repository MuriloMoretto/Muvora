import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import type { ReminderResult } from '../services/notifications';
import { formatDateTime } from '../utils/date';

export type NoticeData = { text: string; ok: boolean };

/** Transforma o resultado do agendamento num aviso para o usuário (ou null se não há o que dizer). */
export function noticeFromResult(result: ReminderResult): NoticeData | null {
  switch (result.status) {
    case 'scheduled':
      return { ok: true, text: `🔔 Lembrete agendado para ${formatDateTime(result.when.toISOString())}` };
    case 'no-permission':
      return { ok: false, text: 'Lembrete não agendado: permissão de notificações negada. Ative nas configurações do celular.' };
    case 'past':
      return { ok: false, text: 'Lembrete não agendado: o horário do lembrete já passou. Escolha uma data mais distante ou uma antecedência menor.' };
    case 'error':
      return { ok: false, text: `Erro ao agendar o lembrete: ${result.message ?? 'desconhecido'}` };
    default:
      return null;
  }
}

export function Notice({ notice }: { notice: NoticeData | null }) {
  if (!notice) return null;
  return (
    <View style={[styles.box, notice.ok ? styles.ok : styles.warn]}>
      <Text style={styles.text}>{notice.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginHorizontal: spacing.md, marginTop: spacing.md, padding: spacing.md, borderRadius: 10 },
  ok: { backgroundColor: '#DCFCE7' },
  warn: { backgroundColor: '#FEE2E2' },
  text: { color: colors.text, fontSize: 14 },
});
