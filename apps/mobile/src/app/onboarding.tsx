// One welcome screen: what the app is, then sign in or look around.
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Jhula } from '@/components/Jhula';
import { Button, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { useApp } from '@/store/app';
import { C, PALETTES, S } from '@/theme';

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const done = useApp((s) => s.setOnboarded);
  const finish = (to: '/login' | '/home') => {
    done();
    router.replace(to);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.card, paddingTop: insets.top }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, margin: S.lg, borderRadius: 32, backgroundColor: PALETTES.jhula.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Jhula width={Math.min(width * 0.72, height * 0.36)} seat={PALETTES.jhula.primaryDeep} sway />
      </View>
      <View style={{ paddingHorizontal: S.xl, paddingBottom: insets.bottom + S.lg, gap: S.md }}>
        <Txt v="display" accessibilityRole="header">
          {STORE.name}
        </Txt>
        <Txt v="bodyLg">Ayurvedic care and swings for your Laddu Gopal, in one Matki.</Txt>
        <Button title="Look around" onPress={() => finish('/home')} />
        <Button title="Sign in or create account" kind="text" onPress={() => finish('/login')} />
      </View>
    </View>
  );
}
