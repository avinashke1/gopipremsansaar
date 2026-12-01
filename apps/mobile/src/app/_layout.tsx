import { Hind_600SemiBold, Hind_700Bold } from '@expo-google-fonts/hind';
import { Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold } from '@expo-google-fonts/mukta';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Grow, Motif } from '@/components/Motif';
import { useApp } from '@/store/app';
import { C, F } from '@/theme';

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Hind_600SemiBold, Hind_700Bold, Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold });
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
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground }, animation: 'fade_from_bottom' }} />
      {intro && <Intro onDone={() => setIntro(false)} />}
    </QueryClientProvider>
  );
}

/** Brand intro: a tulsi sprig grows from the ground, then the name settles in. */
function Intro({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  const word = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: 8 * (1 - p.value) }] }));
  useEffect(() => {
    p.set(withDelay(reduce ? 0 : 420, withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) })));
    const t = setTimeout(onDone, reduce ? 300 : 1400);
    return () => clearTimeout(t);
  }, [onDone, p, reduce]);
  return (
    <Animated.View exiting={FadeOut.duration(260)} style={[StyleSheet.absoluteFill, { backgroundColor: C.ground, alignItems: 'center', justifyContent: 'center', gap: 14 }]}>
      <View style={{ height: 112, justifyContent: 'flex-end' }}>
        <Grow height={112} duration={760}>
          <Motif size={112} />
        </Grow>
      </View>
      <Animated.View style={[{ alignItems: 'center', gap: 4 }, word]}>
        <Text style={{ fontFamily: F.display, fontSize: 32, lineHeight: 40, color: C.primary, includeFontPadding: false }}>Ojasvya Care</Text>
        <Text style={{ fontFamily: F.body, fontSize: 15, color: C.inkSoft }}>Ayurveda for every day</Text>
      </Animated.View>
    </Animated.View>
  );
}
