import { Alert, Platform } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';
import { datesRepository } from '../db/datesRepository';
import { tasksRepository } from '../db/tasksRepository';
import type { ImportantDate, Task } from '../types';
import { nextReminderTime } from '../utils/date';
import { getReminderHealth, requestBatteryExemption, requestExactAlarm } from './reminderHealth';
import { getGuaranteedDelivery } from './settings';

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
const BATTERY_ASKED_KEY = 'batteryAsked';

function confirm(title: string, message: string, okText: string): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Agora não', style: 'cancel', onPress: () => resolve(false) },
        { text: okText, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/**
 * No Android o lembrete só chega na hora certa com duas liberações do usuário:
 * "Alarmes e lembretes" e a bateria sem restrição. Cada uma é pedida uma única vez,
 * quando o primeiro lembrete é agendado. Depois disso, o Painel mostra o estado e
 * permite corrigir quando quiser.
 */
async function askSetupOnce(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const health = await getReminderHealth();

    if (health.exactAlarm === false && (await Storage.getItem(EXACT_ALARM_ASKED_KEY)) !== '1') {
      await Storage.setItem(EXACT_ALARM_ASKED_KEY, '1');
      const ok = await confirm(
        'Lembretes no horário certo',
        'Para o lembrete chegar exatamente na hora marcada, permita "Alarmes e lembretes" ao Muvora.',
        'Permitir',
      );
      if (ok) await requestExactAlarm();
    }

    if (health.batteryOptimized === true && (await Storage.getItem(BATTERY_ASKED_KEY)) !== '1') {
      await Storage.setItem(BATTERY_ASKED_KEY, '1');
      const ok = await confirm(
        'Evite lembretes perdidos',
        'O modo de bateria do celular pode atrasar ou impedir os lembretes do Muvora, principalmente depois de reiniciar o aparelho.\n\n' +
          'Na próxima tela, escolha "Permitir" para o Muvora funcionar sem restrição de bateria.',
        'Continuar',
      );
      if (ok) await requestBatteryExemption();
    }
  } catch {
    // No Expo Go algumas verificações não existem: ignorar, o lembrete segue normalmente.
  }
}

/** Confere a permissão de notificações. Com `interactive`, pede o que faltar; sem, só verifica. */
async function permissionOk(interactive: boolean): Promise<boolean> {
  if (interactive) {
    if (!(await ensurePermission())) return false;
    await askSetupOnce();
    return true;
  }
  await setupNotifications();
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Entrega do lembrete: `alarmClock` (entrega garantida) quando ligada nas configurações. */
async function deliveryOption(): Promise<{ delivery?: 'alarmClock' }> {
  if (Platform.OS !== 'android') return {};
  return (await getGuaranteedDelivery()) ? { delivery: 'alarmClock' } : {};
}

async function schedule(title: string, body: string, when: Date): Promise<string | null> {
  if (when.getTime() <= Date.now()) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
      channelId: channelIdOrUndefined(),
      ...(await deliveryOption()),
    },
  });
}

async function cancel(notificationId: string | null) {
  if (notificationId) await Notifications.cancelScheduledNotificationAsync(notificationId);
}

/**
 * Fila: só uma operação de agendamento por vez. Sem ela, o reagendamento automático ao abrir
 * o app podia correr junto com uma edição e deixar para trás o lembrete antigo (que depois
 * disparava com o horário que já tinha sido mudado).
 */
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

export type ReminderResult =
  | { status: 'scheduled'; when: Date }
  | { status: 'none' | 'past' | 'no-permission' | 'error'; message?: string };

/**
 * (Re)agenda o lembrete de uma tarefa. Chamar após criar/editar/concluir/excluir.
 * Retorna o que aconteceu, para a tela poder avisar o usuário.
 * `interactive: false` não abre pedidos de permissão (usado ao abrir o app).
 */
export function syncTaskReminder(
  task: Task,
  options: { interactive?: boolean } = {},
): Promise<ReminderResult> {
  return serial(() => syncTask(task.id, options.interactive ?? true));
}

async function syncTask(id: number, interactive: boolean): Promise<ReminderResult> {
  try {
    // Sempre relê do banco: o id do lembrete antigo pode ter mudado desde que a tela leu a tarefa.
    const task = await tasksRepository.get(id);
    if (!task) return { status: 'none' };
    await cancel(task.notificationId);
    if (task.done || !task.dueAt) {
      await tasksRepository.setNotificationId(task.id, null);
      return { status: 'none' };
    }
    if (!(await permissionOk(interactive))) {
      await tasksRepository.setNotificationId(task.id, null);
      return { status: 'no-permission' };
    }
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
export function syncDateReminder(
  item: ImportantDate,
  options: { interactive?: boolean } = {},
): Promise<ReminderResult> {
  return serial(() => syncDate(item.id, options.interactive ?? true));
}

async function syncDate(id: number, interactive: boolean): Promise<ReminderResult> {
  try {
    const item = await datesRepository.get(id);
    if (!item) return { status: 'none' };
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
    if (!(await permissionOk(interactive))) {
      await datesRepository.setNotificationId(item.id, null);
      return { status: 'no-permission' };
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
export function refreshDateReminders(): Promise<void> {
  return serial(async () => {
    const dates = await datesRepository.list();
    for (const d of dates) await syncDate(d.id, false);
  });
}

/** Reagenda as tarefas pendentes com prazo, sem pedir permissões. */
export function refreshTaskReminders(): Promise<void> {
  return serial(async () => {
    const tasks = await tasksRepository.list();
    for (const task of tasks) {
      if (!task.done && task.dueAt) await syncTask(task.id, false);
    }
  });
}

/**
 * Reagenda todos os lembretes (tarefas e datas). Chamar ao abrir o app e quando ele volta
 * ao primeiro plano: recupera alarmes perdidos (por exemplo, depois de "Forçar parada")
 * e leva os lembretes de datas anuais para o ano seguinte.
 */
export async function refreshAllReminders(): Promise<void> {
  await refreshTaskReminders();
  await refreshDateReminders();
}

export function cancelReminder(notificationId: string | null): Promise<void> {
  return serial(() => cancel(notificationId));
}

/**
 * Agenda uma notificação de teste para daqui a 10 segundos, do mesmo jeito que os
 * lembretes reais, e devolve um resumo do estado do sistema (para diagnóstico).
 */
export async function runNotificationTest(): Promise<string> {
  const lines: string[] = [];
  try {
    const granted = await ensurePermission();
    const health = await getReminderHealth();
    const guaranteed = Platform.OS === 'android' && (await getGuaranteedDelivery());
    lines.push(
      `Canal: ${
        channelStatus === 'ok' ? 'criado' : channelStatus === 'ok-minimo' ? 'criado (modo simples)' : `FALHOU (${channelError ?? '?'}); canal padrão`
      }`,
    );
    lines.push(`Notificações: ${granted ? 'permitidas' : 'NEGADAS'}`);
    if (Platform.OS === 'android') {
      lines.push(`Alarmes e lembretes: ${health.exactAlarm === null ? 'não verificado' : health.exactAlarm ? 'permitido' : 'NÃO permitido'}`);
      lines.push(`Bateria: ${health.batteryOptimized === null ? 'não verificada' : health.batteryOptimized ? 'OTIMIZADA (pode atrasar)' : 'sem restrição'}`);
      lines.push(`Entrega garantida: ${guaranteed ? 'ligada' : 'desligada'}`);
    }
    if (!granted) return lines.join('\n');

    await Notifications.scheduleNotificationAsync({
      content: { title: 'Teste do Muvora', body: 'Se você está lendo isto, as notificações funcionam.' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(Date.now() + 10_000),
        channelId: channelIdOrUndefined(),
        ...(await deliveryOption()),
      },
    });
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    lines.push(`Lembretes agendados agora: ${pending.length}`);
    lines.push('\nTeste agendado para 10 segundos. Minimize o app e aguarde.');
  } catch (e) {
    lines.push(`Erro: ${e instanceof Error ? e.message : String(e)}`);
  }
  return lines.join('\n');
}
