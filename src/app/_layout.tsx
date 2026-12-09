import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AnimatedSplash, finishSplash } from '../components/AnimatedSplash';
import { TabIcon } from '../components/TabIcon';
import { colors } from '../constants/theme';
import { getDb } from '../db/database';
import { refreshAllReminders, setupNotifications } from '../services/notifications';
import { splashStore } from '../services/splashStore';

// Mantém a tela de abertura nativa até a animação assumir (troca sem piscar).
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [splash, setSplash] = useState(!splashStore.isDone());
  useEffect(() => {
    getDb();
    setupNotifications();
    // Reagenda tudo ao abrir e sempre que o app volta ao primeiro plano:
    // recupera alarmes perdidos e renova os anos à frente das datas anuais.
    const run = () => refreshAllReminders().catch(() => {});
    run();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') run();
    });
    return () => sub.remove();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.faint,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
          tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Painel', tabBarIcon: ({ color, size }) => <TabIcon name="painel" color={color} size={size} /> }} />
        <Tabs.Screen name="tarefas" options={{ title: 'Tarefas', tabBarIcon: ({ color, size }) => <TabIcon name="tarefas" color={color} size={size} /> }} />
        <Tabs.Screen name="datas" options={{ title: 'Datas', tabBarIcon: ({ color, size }) => <TabIcon name="datas" color={color} size={size} /> }} />
        <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: ({ color, size }) => <TabIcon name="ajustes" color={color} size={size} /> }} />
      </Tabs>
      {splash ? <AnimatedSplash onFinish={() => { finishSplash(); setSplash(false); }} /> : null}
    </View>
  );
}
