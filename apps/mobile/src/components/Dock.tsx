// The floating dock: Sansaar, both shops, Search, Cart. Only the active item shows its name.
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cartCount, useApp } from '@/store/app';
import { PALETTES, R, S, shadow, T, type Palette } from '@/theme';

import { SwingIcon } from './Motif';
import { Badge, Icon, type IconName } from './ui';

type Item = { key: string; label: string; icon: IconName | 'swing'; tone: Palette; go: () => void };

export function Dock({ route }: { route: string }) {
  const insets = useSafeAreaInsets();
  const count = useApp((s) => cartCount(s.cart));
  const world = route === 'care' || route === 'jhula' ? route : null;
  const C = PALETTES[world ?? 'sansaar'];
  const items: Item[] = [
    { key: 'home', label: 'Sansaar', icon: 'home-outline', tone: PALETTES.sansaar, go: () => router.navigate('/home') },
    { key: 'care', label: 'Ayurveda', icon: 'leaf', tone: PALETTES.care, go: () => router.navigate('/care') },
    { key: 'jhula', label: 'Jhula', icon: 'swing', tone: PALETTES.jhula, go: () => router.navigate('/jhula') },
    { key: 'search', label: 'Search', icon: 'magnify', tone: PALETTES.sansaar, go: () => router.push({ pathname: '/search', params: world ? { world } : {} }) },
    { key: 'cart', label: 'Cart', icon: 'shopping-outline', tone: PALETTES.sansaar, go: () => router.navigate('/cart') },
  ];
  return (
    <View style={{ backgroundColor: C.ground, paddingHorizontal: S.md, paddingTop: S.sm, paddingBottom: insets.bottom + S.sm }}>
      <View accessibilityRole="tablist" style={[{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: R.pill, padding: 6 }, shadow]}>
        {items.map((i) => {
          const on = i.key === route;
          // The shop switches keep their own colour even when idle, so they read as two places.
          const fg = on ? i.tone.onPrimary : i.key === 'care' || i.key === 'jhula' ? i.tone.primary : C.inkSoft;
          return (
            <Pressable
              key={i.key}
              onPress={i.go}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={i.key === 'cart' && count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : i.label}
              android_ripple={{ color: on ? i.tone.rippleOnDark : i.tone.ripple }}
              style={{ minHeight: 48, minWidth: 48, paddingHorizontal: S.md, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden', backgroundColor: on ? i.tone.primary : 'transparent' }}>
              {/* The badge hangs off the icon, so it never covers the label. */}
              <View>
                {i.icon === 'swing' ? <SwingIcon color={fg} /> : <Icon name={i.icon} size={22} color={fg} />}
                {i.key === 'cart' && count > 0 && <Badge n={count} style={{ position: 'absolute', top: -10, right: -10 }} />}
              </View>
              {on && (
                <Text maxFontSizeMultiplier={1.15} style={[T.label, { color: fg }]}>
                  {i.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
