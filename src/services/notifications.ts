import { Alert, Platform } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';
import { datesRepository } from '../db/datesRepository';
import { tasksRepository } from '../db/tasksRepository';
import type { ImportantDate, Task } from '../types';
import { nextReminderTime } from '../utils/date';

const CHANNEL_ID = 'muvora-lembretes';

let setupPromise: Promise<void> | null = null;
/** Estado do canal, para o diagnóstico: 'ok', 'ok-minimo', 'falhou' ou null (ainda não tentou). */
let channelStatus: 'ok' | 'ok-minimo' | 'falhou' | null = null;
let channelError: string | null = null;

/**
 * Configura handler e canal de notificações (uma única vez).
 * No Android 13+ o canal precisa existir antes de pedir a permissão.
 * Se a criação do canal falhar, o app continua funcionando: sem `channelId`,
 * o expo-notifications usa um canal padrão próprio.
 */
export function setupNotifications(): Promise<void> {
  if (!setupPromise) {
    setupPromise = (async () => {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
      if (Platform.OS !== 'android') return;
      try {
        // Tentativa 1: opções completas (como no exemplo da documentação do Expo).
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'Lembretes',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4F46E5',
        });
        channelStatus = 'ok';
      } catch (e1) {
        try {
          // Tentativa 2: só o essencial.
          await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
            name: 'Lembretes',
            importance: Notifications.AndroidImportance.DEFAULT,
          });
          channelStatus = 'ok-minimo';
        } catch (e2) {
          channelStatus = 'falhou';
          channelError = e2 instanceof Error ? e2.message : String(e2);
        }
      }
    })();
  }
  return setupPromise;
}

/** Só usa o canal próprio se ele foi criado; senão deixa o Expo escolher o padrão. */
function channelIdOrUndefined(): string | undefined {
  return channelStatus === 'ok' || channelStatus === 'ok-minimo' ? CHANNEL_ID : undefined;
}

export async function ensurePermission(): Promise<boolean> {
  await setupNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

const EXACT_ALARM_ASKED_KEY = 'exactAlarmAsked';

/**
 * No Android 14+ o app nasce sem permissão de "Alarmes e lembretes", e sem ela
 * o lembrete pode chegar atrasado. Pergunta uma única vez (o "já perguntei"
 * fica salvo no aparelho) e abre a tela certa das configurações.
 */
async function askExactAlarmOnce(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const status = await Notifications.getExactAlarmPermissionsAsync();
    if (status.granted) return;
    if ((await Storage.getItem(EXACT_ALARM_ASKED_KEY)) === '1') return;
    await Storage.setItem(EXACT_ALARM_ASKED_KEY, '1');

    const openSettings = await new Promise<boolean>((resolve) => {
      Alert.alert(
        'Lembretes no horário certo',
        'Para o lembrete chegar exatamente na hora marcada, permita "Alarmes e lembretes" ao Muvora nas configurações.\n\n' +
          'Dica: em Apps > Muvora > Bateria, escolha "Sem restrições" para o celular não segurar os avisos.',
        [
          { text: 'Agora não', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Abrir configurações', onPress: () => resolve(true) },
        ],
        { cancelable: true, onDismiss: () => resolve(false) },
      );
    });
    if (openSettings) await Notifications.requestExactAlarmPermissionsAsync();
  } catch {
    // No Expo Go (sem a permissão declarada) isto falha: ignorar, o lembrete segue aproximado.
  }
}

async function schedule(title: string, body: string, when: Date): Promise<string | null> {
  if (when.getTime() <= Date.now()) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
      channelId: channelIdOrUndefined(),
    },
  });
}

async function cancel(notificationId: string | null) {
  if (notificationId) await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export type ReminderResult =
  | { status: 'scheduled'; when: Date }
  | { status: 'none' | 'past' | 'no-permission' | 'error'; message?: string };

/**
 * (Re)agenda o lembrete de uma tarefa. Chamar após criar/editar/concluir/excluir.
 * Retorna o que aconteceu, para a tela poder avisar o usuário.
 */
export async function syncTaskReminder(task: Task): Promise<ReminderResult> {
  try {
    await cancel(task.notificationId);
    if (task.done || !task.dueAt) {
      await tasksRepository.setNotificationId(task.id, null);
      return { status: 'none' };
    }
    if (!(await ensurePermission())) {
      await tasksRepository.setNotificationId(task.id, null);
      return { status: 'no-permission' };
    }
    await askExactAlarmOnce();
    const when = new Date(new Date(task.dueAt).getTime() - task.remindMinutesBefore * 60_000);
    const newId = await schedule('Tarefa pendente', task.title, when);
    await tasksRepository.setNotificationId(task.id, newId);
    return newId ? { status: 'scheduled', when } : { status: 'past' };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * (Re)agenda o lembrete de uma data importante (às 9h, com a antecedência escolhida).
 * Em datas com repetição anual agenda a próxima ocorrência futura.
 * `interactive: false` não abre pedidos de permissão (usado ao abrir o app).
 */
export async function syncDateReminder(
  item: ImportantDate,
  { interactive = true }: { interactive?: boolean } = {},
): Promise<ReminderResult> {
  try {
    await cancel(item.notificationId);
    if (item.remindDaysBefore < 0) {
      await datesRepository.setNotificationId(item.id, null);
      return { status: 'none' };
    }
    const when = nextReminderTime(item.date, item.repeatsYearly, item.remindDaysBefore);
    if (!when) {
      await datesRepository.setNotificationId(item.id, null);
      return { status: 'past' };
    }
    if (interactive) {
      if (!(await ensurePermission())) {
        await datesRepository.setNotificationId(item.id, null);
        return { status: 'no-permission' };
      }
      await askExactAlarmOnce();
    } else {
      await setupNotifications();
      if (!(await Notifications.getPermissionsAsync()).granted) {
        await datesRepository.setNotificationId(item.id, null);
        return { status: 'no-permission' };
      }
    }
    const newId = await schedule('Data importante', item.title, when);
    await datesRepository.setNotificationId(item.id, newId);
    return newId ? { status: 'scheduled', when } : { status: 'past' };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * Reagenda os lembretes de todas as datas, sem pedir permissões. Chamar ao abrir o app:
 * é o que leva o lembrete de uma data com repetição anual para o ano seguinte.
 */
export async function refreshDateReminders(): Promise<void> {
  const dates = await datesRepository.list();
  for (const d of dates) {
    await syncDateReminder(d, { interactive: false });
  }
}

export async function cancelReminder(notificationId: string | null) {
  await cancel(notificationId);
}

/**
 * Agenda uma notificação de teste para daqui a 10 segundos e devolve um
 * resumo do estado do sistema de notificações (para diagnóstico).
 */
export async function runNotificationTest(): Promise<string> {
  const lines: string[] = [];
  try {
    const granted = await ensurePermission();
    lines.push(
      `Canal de notificações: ${
        channelStatus === 'ok' ? 'criado' : channelStatus === 'ok-minimo' ? 'criado (modo simples)' : `FALHOU (${channelError ?? '?'}); usando canal padrão`
      }`,
    );
    lines.push(`Permissão de notificações: ${granted ? 'concedida' : 'NEGADA'}`);

    if (Platform.OS === 'android') {
      try {
        const exact = await Notifications.getExactAlarmPermissionsAsync();
        lines.push(`Alarme exato: ${exact.granted ? 'concedido' : 'não concedido (horário aproximado)'}`);
      } catch {
        lines.push('Alarme exato: não foi possível verificar');
      }
    }

    if (!granted) return lines.join('\n');

    await Notifications.scheduleNotificationAsync({
      content: { title: 'Teste do Muvora', body: 'Se você está lendo isto, as notificações funcionam.' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 10,
        channelId: channelIdOrUndefined(),
      },
    });
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    lines.push(`Lembretes agendados agora: ${pending.length}`);
    lines.push('Teste agendado para 10 segundos. Minimize o app e aguarde.');
  } catch (e) {
    lines.push(`Erro: ${e instanceof Error ? e.message : String(e)}`);
  }
  return lines.join('\n');
}
