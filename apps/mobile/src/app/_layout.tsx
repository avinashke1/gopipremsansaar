import { Eczar_600SemiBold, Eczar_700Bold } from '@expo-google-fonts/eczar';
import { Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold } from '@expo-google-fonts/mukta';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { BrandMark } from '@/components/Motif';
import { useApp } from '@/store/app';
import { C, F } from '@/theme';

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Eczar_600SemiBold, Eczar_700Bold, Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold });
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());
  const [intro, setIntro] = useState(true);

  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);
  const ready = fontsLoaded && hydrated;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground }, animation: 'fade_from_bottom' }} />
      {intro && <Intro onDone={() => setIntro(false)} />}
    </QueryClientProvider>
  );
}

/** Brand intro: the block is pressed onto the cloth, then lifts away. */
function Intro({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  const mark = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: 1.25 - 0.25 * p.value }] }));
  const word = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: 8 * (1 - p.value) }] }));
  useEffect(() => {
    p.set(withTiming(1, { duration: 520, easing: Easing.out(Easing.exp) }));
    const t = setTimeout(onDone, reduce ? 300 : 1100);
    return () => clearTimeout(t);
  }, [onDone, p, reduce]);
  return (
    <Animated.View exiting={FadeOut.duration(260)} style={[StyleSheet.absoluteFill, { backgroundColor: C.night, alignItems: 'center', justifyContent: 'center', gap: 18 }]}>
      <Animated.View style={mark}>
        <BrandMark size={96} />
      </Animated.View>
      <Animated.View style={[{ alignItems: 'center' }, word]}>
        <Text style={{ fontFamily: F.displayBold, fontSize: 34, color: C.onNight }}>Ojasvya Care</Text>
        <View style={{ height: 1, width: 48, backgroundColor: C.zari, marginVertical: 8 }} />
        <Text style={{ fontFamily: F.body, fontSize: 15, color: C.onNightSoft }}>Ayurveda for every day</Text>
      </Animated.View>
    </Animated.View>
  );
}
