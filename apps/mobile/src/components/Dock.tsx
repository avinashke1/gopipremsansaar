// The floating dock: Sansaar, the three shops, Search, Matki (the cart). Only the active item shows its name, where there is room.
import { router } from 'expo-router';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/lib/useT';
import { cartCount, useApp } from '@/store/app';
import { CLAY_DEEP, hindiFont, PALETTES, R, S, shadow, T, type Palette } from '@/theme';

import { SwingIcon } from './Motif';
import { Badge, Icon, type IconName } from './ui';

type Item = { key: string; label: string; icon: IconName | 'swing'; tone: Palette; go: () => void };

export function Dock({ route }: { route: string }) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const count = useApp((s) => cartCount(s.cart));
  // Six items leave no room for a name on narrow phones; the accessibility label stays.
  const roomForLabel = useWindowDimensions().width >= 400;
  const world = route === 'care' || route === 'jhula' || route === 'collection' ? route : null;
  const C = PALETTES[world ?? 'sansaar'];
  const items: Item[] = [
    { key: 'home', label: 'Sansaar', icon: 'home-outline', tone: PALETTES.sansaar, go: () => router.navigate('/home') },
    { key: 'care', label: 'Ayurveda', icon: 'leaf', tone: PALETTES.care, go: () => router.navigate('/care') },
    { key: 'jhula', label: 'Jhula', icon: 'swing', tone: PALETTES.jhula, go: () => router.navigate('/jhula') },
    { key: 'collection', label: 'Collection', icon: 'hands-pray', tone: PALETTES.collection, go: () => router.navigate('/collection') },
    { key: 'search', label: 'Search', icon: 'magnify', tone: PALETTES.sansaar, go: () => router.push({ pathname: '/search', params: world ? { world } : {} }) },
    { key: 'cart', label: 'Matki', icon: 'matki', tone: PALETTES.sansaar, go: () => router.navigate('/cart') },
  ];
  return (
    <View style={{ backgroundColor: C.ground, paddingHorizontal: S.md, paddingTop: S.sm, paddingBottom: insets.bottom + S.sm }}>
      <View accessibilityRole="tablist" style={[{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: R.pill, padding: 6 }, shadow]}>
        {items.map((i) => {
          const on = i.key === route;
          // The shop switches keep their own colour even when idle, so they read as two places.
          const clay = i.key === 'cart' && on;
          const fg = on ? i.tone.onPrimary : i.key === 'care' || i.key === 'jhula' || i.key === 'collection' ? i.tone.primary : C.inkSoft;
          return (
            <Pressable
              key={i.key}
              onPress={i.go}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t(i.key === 'cart' && count ? `Matki, ${count} ${count === 1 ? 'item' : 'items'}` : i.label)}
              android_ripple={{ color: on ? i.tone.rippleOnDark : i.tone.ripple }}
              style={{ minHeight: 48, minWidth: 48, paddingHorizontal: roomForLabel ? S.md : 0, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden', backgroundColor: clay ? CLAY_DEEP : on ? i.tone.primary : 'transparent' }}>
              {/* The badge hangs off the icon, so it never covers the label. */}
              <View>
                {i.icon === 'swing' ? <SwingIcon color={fg} /> : <Icon name={i.icon} size={22} color={fg} />}
                {i.key === 'cart' && count > 0 && <Badge n={count} style={{ position: 'absolute', top: -10, right: -10, backgroundColor: CLAY_DEEP, ...(on && { borderWidth: 1.5, borderColor: '#FFFFFF' }) }} />}
              </View>
              {on && roomForLabel && (
                <Text maxFontSizeMultiplier={1.15} style={[T.label, { color: fg }, hindiFont(t(i.label), T.label.fontFamily)]}>
                  {t(i.label)}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
