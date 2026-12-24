import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { WelcomeToast } from '@/components/WelcomeToast';
import { refreshOrders } from '@/lib/actions';
import { loadCachedCatalog, queryClient, syncCatalog } from '@/lib/catalogSync';
import { useApp } from '@/store/app';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Sora_600SemiBold, Sora_700Bold, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_800ExtraBold });
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());

  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);
  const [cached, setCached] = useState(false);
  useEffect(() => {
    if (hydrated) loadCachedCatalog().then(() => setCached(true));
  }, [hydrated]);
  const ready = fontsLoaded && hydrated && cached;
  // Fresh products and order status on start, on return to the app, and each minute while it is open.
  useEffect(() => {
    if (!ready) return;
    const sync = () => {
      syncCatalog();
      refreshOrders().catch(() => {});
    };
    sync();
    const timer = setInterval(() => AppState.currentState === 'active' && syncCatalog(), 60000);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && sync());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [ready]);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground }, animation: 'fade_from_bottom' }} />
      <WelcomeToast />
    </QueryClientProvider>
  );
}
