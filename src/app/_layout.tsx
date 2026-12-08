import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Tabs } from 'expo-router';
import { TabIcon } from '../components/TabIcon';
import { colors } from '../constants/theme';
import { getDb } from '../db/database';
import { refreshAllReminders, setupNotifications } from '../services/notifications';

export default function RootLayout() {
  useEffect(() => {
    getDb();
    setupNotifications();
    // Reagenda tudo ao abrir e sempre que o app volta ao primeiro plano:
    // recupera alarmes perdidos e leva datas anuais para a próxima ocorrência.
    const run = () => refreshAllReminders().catch(() => {});
    run();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') run();
    });
    return () => sub.remove();
  }, []);

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, headerTitleAlign: 'center' }}>
      <Tabs.Screen name="index" options={{ title: 'Painel', tabBarIcon: ({ color, size }) => <TabIcon name="painel" color={color} size={size} /> }} />
      <Tabs.Screen name="tarefas" options={{ title: 'Tarefas', tabBarIcon: ({ color, size }) => <TabIcon name="tarefas" color={color} size={size} /> }} />
      <Tabs.Screen name="datas" options={{ title: 'Datas', tabBarIcon: ({ color, size }) => <TabIcon name="datas" color={color} size={size} /> }} />
    </Tabs>
  );
}
