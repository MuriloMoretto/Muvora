import { Linking, Platform } from 'react-native';
import * as Battery from 'expo-battery';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';

/** Estado de tudo que o Android exige para um lembrete chegar na hora. */
export type ReminderHealth = {
  /** Permissão de notificações. */
  notifications: boolean;
  /** Permissão "Alarmes e lembretes" (null fora do Android ou se não deu para verificar). */
  exactAlarm: boolean | null;
  /** true = o app ainda está sujeito à otimização de bateria (pode atrasar ou perder lembretes). */
  batteryOptimized: boolean | null;
};

export async function getReminderHealth(): Promise<ReminderHealth> {
  const perm = await Notifications.getPermissionsAsync();
  let exactAlarm: boolean | null = null;
  let batteryOptimized: boolean | null = null;
  if (Platform.OS === 'android') {
    try {
      exactAlarm = (await Notifications.getExactAlarmPermissionsAsync()).granted;
    } catch {
      exactAlarm = null;
    }
    try {
      batteryOptimized = await Battery.isBatteryOptimizationEnabledAsync();
    } catch {
      batteryOptimized = null;
    }
  }
  return { notifications: perm.granted, exactAlarm, batteryOptimized };
}

/** true quando todos os requisitos conhecidos estão ok. */
export function isHealthy(h: ReminderHealth): boolean {
  return h.notifications && h.exactAlarm !== false && h.batteryOptimized !== true;
}

/** Abre a tela "Alarmes e lembretes" para o usuário liberar o alarme exato. */
export async function requestExactAlarm(): Promise<void> {
  try {
    await Notifications.requestExactAlarmPermissionsAsync();
  } catch {
    await Linking.openSettings();
  }
}

/**
 * Pede ao usuário para tirar a restrição de bateria do app. Abre a janela do sistema
 * "Permitir que o app seja executado sempre em segundo plano?". Se ela não estiver
 * disponível (por exemplo no Expo Go), abre a lista de otimização de bateria.
 * Resolve quando o usuário volta ao app.
 */
export async function requestBatteryExemption(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const pkg = Constants.expoConfig?.android?.package;
  const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  try {
    if (!pkg || inExpoGo) throw new Error('use-list');
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, {
      data: `package:${pkg}`,
    });
  } catch {
    try {
      await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
    } catch {
      await Linking.openSettings();
    }
  }
}

/** Abre as configurações do app (para liberar as notificações). */
export function openAppSettings(): Promise<void> {
  return Linking.openSettings();
}
