import { Alert, Platform } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';
import { datesRepository } from '../db/datesRepository';
import { tasksRepository } from '../db/tasksRepository';
import type { ImportantDate, Task } from '../types';
import { ageAt, reminderSlots, formatTime } from '../utils/date';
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
 * quando o primeiro lembrete é agendado. Depois disso, a tela Ajustes mostra o estado
 * e permite corrigir quando quiser.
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

/**
 * Um lembrete pode ter vários avisos agendados (datas anuais agendam alguns anos de uma vez).
 * No banco os ids ficam como texto JSON; ids simples de versões antigas também são aceitos.
 */
function decodeIds(stored: string | null): string[] {
  if (!stored) return [];
  if (stored.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
  return [stored];
}

const encodeIds = (ids: string[]): string | null => (ids.length ? JSON.stringify(ids) : null);

async function cancel(stored: string | null) {
  for (const id of decodeIds(stored)) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Um aviso que já não existe não deve impedir o resto.
    }
  }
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
  | { status: 'scheduled'; when: Date; count: number }
  | { status: 'none' | 'past' | 'no-permission' | 'error'; message?: string };

/** Quantos anos à frente agendar, para não passar do limite de alarmes do Android (cerca de 500). */
async function yearsAhead(): Promise<number> {
  const total = (await datesRepository.list()).length;
  if (total <= 40) return 5;
  if (total <= 80) return 3;
  if (total <= 150) return 2;
  return 1;
}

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
    const due = new Date(task.dueAt);
    const when = new Date(due.getTime() - task.remindMinutesBefore * 60_000);
    const body =
      task.remindMinutesBefore === 0
        ? `Prazo agora, às ${formatTime(task.dueAt)}`
        : `Prazo às ${formatTime(task.dueAt)}`;
    const newId = await schedule(task.title, body, when);
    await tasksRepository.setNotificationId(task.id, newId ? encodeIds([newId]) : null);
    return newId ? { status: 'scheduled', when, count: 1 } : { status: 'past' };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

const whenLabel = (daysBefore: number) =>
  daysBefore === 0 ? 'hoje' : daysBefore === 1 ? 'amanhã' : `em ${daysBefore} dias`;

/**
 * (Re)agenda os lembretes de uma data importante, no horário escolhido para ela.
 * Datas com repetição anual agendam vários anos de uma vez, e por isso continuam avisando
 * mesmo que o app não seja aberto. Em aniversários o aviso mostra a idade.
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
    const slots = reminderSlots(
      item.date, item.repeatsYearly, item.remindDaysBefore, item.remindTime, new Date(), await yearsAhead(),
    );
    if (slots.length === 0) {
      await datesRepository.setNotificationId(item.id, null);
      return { status: 'past' };
    }
    if (!(await permissionOk(interactive))) {
      await datesRepository.setNotificationId(item.id, null);
      return { status: 'no-permission' };
    }
    const isBirthday = item.category === 'aniversario';
    const ids: string[] = [];
    for (const slot of slots) {
      const age = isBirthday && item.repeatsYearly ? ageAt(item.date, slot.occurrence) : 0;
      const title = `${isBirthday ? 'Aniversário' : 'Data importante'} ${whenLabel(item.remindDaysBefore)}`;
      const body = age > 0 ? `${item.title}, ${age} ${age === 1 ? 'ano' : 'anos'}` : item.title;
      const newId = await schedule(title, body, slot.when);
      if (newId) ids.push(newId);
    }
    await datesRepository.setNotificationId(item.id, encodeIds(ids));
    return ids.length ? { status: 'scheduled', when: slots[0].when, count: ids.length } : { status: 'past' };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * Reagenda os lembretes de todas as datas, sem pedir permissões. Renova a janela de anos à frente
 * a cada abertura do app.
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
 * e renova a janela de anos das datas anuais.
 */
export async function refreshAllReminders(): Promise<void> {
  await refreshTaskReminders();
  await refreshDateReminders();
}

export function cancelReminder(notificationId: string | null): Promise<void> {
  return serial(() => cancel(notificationId));
}

export type TestReport = { label: string; value: string; ok: boolean | null }[];

/**
 * Agenda uma notificação de teste para daqui a 10 segundos, do mesmo jeito que os
 * lembretes reais, e devolve um resumo do estado do sistema (para diagnóstico).
 */
export async function runNotificationTest(): Promise<TestReport> {
  const report: TestReport = [];
  try {
    const granted = await ensurePermission();
    const health = await getReminderHealth();
    const guaranteed = Platform.OS === 'android' && (await getGuaranteedDelivery());
    report.push({
      label: 'Canal de notificação',
      value:
        channelStatus === 'ok' ? 'criado'
        : channelStatus === 'ok-minimo' ? 'criado (modo simples)'
        : `falhou (${channelError ?? '?'}), usando o canal padrão`,
      ok: channelStatus === 'ok' || channelStatus === 'ok-minimo',
    });
    report.push({ label: 'Notificações', value: granted ? 'permitidas' : 'negadas', ok: granted });
    if (Platform.OS === 'android') {
      report.push({
        label: 'Alarmes e lembretes',
        value: health.exactAlarm === null ? 'não verificado' : health.exactAlarm ? 'permitido' : 'não permitido',
        ok: health.exactAlarm,
      });
      report.push({
        label: 'Bateria',
        value: health.batteryOptimized === null ? 'não verificada' : health.batteryOptimized ? 'otimizada (pode atrasar)' : 'sem restrição',
        ok: health.batteryOptimized === null ? null : !health.batteryOptimized,
      });
      report.push({ label: 'Entrega garantida', value: guaranteed ? 'ligada' : 'desligada', ok: null });
    }
    if (!granted) return report;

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
    report.push({ label: 'Lembretes agendados', value: String(pending.length), ok: null });
    report.push({ label: 'Teste', value: 'agendado para 10 segundos. Minimize o app e aguarde.', ok: true });
  } catch (e) {
    report.push({ label: 'Erro', value: e instanceof Error ? e.message : String(e), ok: false });
  }
  return report;
}
