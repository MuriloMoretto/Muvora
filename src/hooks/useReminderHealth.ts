import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  getReminderHealth, openAppSettings, requestBatteryExemption, requestExactAlarm, type ReminderHealth,
} from '../services/reminderHealth';

/** Estado dos requisitos de lembrete, atualizado ao focar a tela e ao voltar das configurações. */
export function useReminderHealth() {
  const [health, setHealth] = useState<ReminderHealth | null>(null);

  const reload = useCallback(async () => {
    try {
      setHealth(await getReminderHealth());
    } catch {
      // Sem acesso ao estado (ex.: Expo Go): a tela simplesmente não mostra o cartão.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') reload();
      });
      return () => sub.remove();
    }, [reload]),
  );

  /** Corrige o primeiro item pendente (um passo por toque). */
  const fixNext = useCallback(async () => {
    if (!health) return;
    if (!health.notifications) await openAppSettings();
    else if (health.exactAlarm === false) await requestExactAlarm();
    else if (health.batteryOptimized === true) await requestBatteryExemption();
    await reload();
  }, [health, reload]);

  return { health, reload, fixNext };
}
