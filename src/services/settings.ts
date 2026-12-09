import Storage from 'expo-sqlite/kv-store';
import { DEFAULT_DATE_TIME } from '../constants/reminders';

const GUARANTEED_DELIVERY_KEY = 'guaranteedDelivery';

/**
 * Entrega garantida (Android): agenda os lembretes como alarmes do sistema
 * (`alarmClock`), que o Android entrega no horário e não adia por economia de bateria.
 * Contrapartida: um ícone de alarme aparece na barra de status enquanto houver lembrete agendado.
 * Ligada por padrão.
 */
export async function getGuaranteedDelivery(): Promise<boolean> {
  try {
    return (await Storage.getItem(GUARANTEED_DELIVERY_KEY)) !== '0';
  } catch {
    return true;
  }
}

export async function setGuaranteedDelivery(value: boolean): Promise<void> {
  await Storage.setItem(GUARANTEED_DELIVERY_KEY, value ? '1' : '0');
}

const DATE_TIME_KEY = 'defaultDateTime';

/** Horário padrão dos lembretes de datas novas ("HH:MM"). */
export async function getDefaultDateTime(): Promise<string> {
  try {
    return (await Storage.getItem(DATE_TIME_KEY)) ?? DEFAULT_DATE_TIME;
  } catch {
    return DEFAULT_DATE_TIME;
  }
}

export async function setDefaultDateTime(value: string): Promise<void> {
  await Storage.setItem(DATE_TIME_KEY, value);
}

const USER_NAME_KEY = 'userName';
const NAME_ASKED_KEY = 'nameAsked';

/** Nome do usuário (vazio se não informado). */
export async function getUserName(): Promise<string> {
  try {
    return (await Storage.getItem(USER_NAME_KEY)) ?? '';
  } catch {
    return '';
  }
}

export async function setUserName(name: string): Promise<void> {
  await Storage.setItem(USER_NAME_KEY, name.trim());
  await Storage.setItem(NAME_ASKED_KEY, '1');
}

/** Se o app já perguntou o nome (para perguntar uma única vez). */
export async function wasNameAsked(): Promise<boolean> {
  try {
    return (await Storage.getItem(NAME_ASKED_KEY)) === '1';
  } catch {
    return true;
  }
}

export async function markNameAsked(): Promise<void> {
  await Storage.setItem(NAME_ASKED_KEY, '1');
}
