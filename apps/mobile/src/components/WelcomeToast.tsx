// "Radhe Radhe, Avinash!" for a moment, right after signing in or creating an account.
import { useEffect, useState } from 'react';
import Animated, { FadeInUp, FadeOutUp, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { firstName } from '@/lib/userName';
import { useApp, type Gender } from '@/store/app';
import { C, R, S, shadow } from '@/theme';

import { Avatar } from './Avatar';
import { Txt } from './ui';
import { useT } from '@/lib/useT';

export function WelcomeToast() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const [who, setWho] = useState<{ name: string; photo?: string; gender?: Gender } | null>(null);

  useEffect(
    () =>
      useApp.subscribe((s, prev) => {
        if (s.user && !prev.user) setWho({ name: s.user.name, photo: s.user.photo, gender: s.user.gender });
      }),
    [],
  );
  useEffect(() => {
    if (!who) return;
    const t = setTimeout(() => setWho(null), 3200);
    return () => clearTimeout(t);
  }, [who]);

  if (!who) return null;
  const name = firstName(who.name);
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      entering={FadeInUp.duration(380).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutUp.duration(260).reduceMotion(ReduceMotion.System)}
      style={[{ position: 'absolute', top: insets.top + S.sm, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: S.md, maxWidth: '92%', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: R.pill, paddingVertical: S.sm, paddingLeft: S.sm, paddingRight: S.xl }, shadow]}>
      <Avatar name={who.name} photo={who.photo} gender={who.gender} size={40} />
      <Txt v="titleSm" numberOfLines={1} raw style={{ flexShrink: 1 }}>
        {name ? `${t('Radhe Radhe')}, ${name}!` : t('Radhe Radhe!')}
      </Txt>
    </Animated.View>
  );
}
