import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../constants/theme';
import type { ReminderResult } from '../services/notifications';
import { formatDateTime } from '../utils/date';
import { Icon } from './Icon';

export type NoticeData = { text: string; ok: boolean };

/** Transforma o resultado do agendamento num aviso para o usuário (ou null se não há o que dizer). */
export function noticeFromResult(result: ReminderResult): NoticeData | null {
  switch (result.status) {
    case 'scheduled':
      return {
        ok: true,
        text:
          result.count > 1
            ? `Lembrete agendado para ${formatDateTime(result.when.toISOString())}, e para os próximos ${result.count - 1} anos.`
            : `Lembrete agendado para ${formatDateTime(result.when.toISOString())}.`,
      };
    case 'no-permission':
      return { ok: false, text: 'Lembrete não agendado: a permissão de notificações está negada. Ative em Ajustes.' };
    case 'past':
      return { ok: false, text: 'Lembrete não agendado: o horário do lembrete já passou. Escolha uma data mais distante ou uma antecedência menor.' };
    case 'error':
      return { ok: false, text: `Erro ao agendar o lembrete: ${result.message ?? 'desconhecido'}` };
    default:
      return null;
  }
}

/** Aviso flutuante no alto da tela, com ícone e cor conforme o resultado. */
export function Notice({ notice }: { notice: NoticeData | null }) {
  if (!notice) return null;
  return (
    <View style={[styles.box, notice.ok ? styles.ok : styles.warn]} pointerEvents="none">
      <Icon name={notice.ok ? 'check' : 'alert'} size={18} color={notice.ok ? colors.success : colors.warn} strokeWidth={2.5} />
      <Text style={styles.text}>{notice.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md,
    borderRadius: radius.md, borderWidth: 1, ...shadow,
  },
  ok: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  warn: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  text: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 19 },
});
