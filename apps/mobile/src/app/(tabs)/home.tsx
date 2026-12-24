// Sansaar: the Vrindavan sky, the three doors, then shortcuts.
import { router, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { GopiFront } from '@/components/GopiFront';
import { Herbs } from '@/components/Herbs';
import { Jhula } from '@/components/Jhula';
import { Carousel, HOME_SLIDES } from '@/components/Carousel';
import { BrandMark } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { PinSheet } from '@/components/Pin';
import { SearchPill } from '@/components/SearchPill';
import { ProductRails } from '@/components/ProductRails';
import { SevaCard } from '@/components/SevaCard';
import { Sky } from '@/components/Sky';
import { card, Icon, IconButton, Txt } from '@/components/ui';
import { STORE, WORLDS } from '@/config/store';
import type { Form, World } from '@/data/catalog';
import { stateForPin } from '@/lib/pinState';
import { useT } from '@/lib/useT';
import { cartCount, useApp } from '@/store/app';
import { C, PALETTES, R, S, type Dye } from '@/theme';

const SHORTCUTS: [string, Form, Dye, Href, World][] = [
  ['Teas', 'box', 'gold', '/category/teas', 'care'],
  ['Oils', 'bottle', 'bark', '/category/oils', 'care'],
  ['Immunity', 'jar', 'leaf', '/category/immunity', 'care'],
  ['Arch', 'jhulaArch', 'gold', '/category/jhula-arch', 'jhula'],
  ['Beam', 'jhulaBeam', 'gold', '/category/jhula-beam', 'jhula'],
  ['Round', 'jhulaRound', 'gold', '/category/jhula-round', 'jhula'],
  ['Poshak', 'poshak', 'madder', '/category/poshak-winter', 'collection'],
  ['Mala', 'mala', 'leaf', '/category/kanthi-mala', 'collection'],
  ['Dhoop', 'incense', 'gold', '/category/dhoop', 'collection'],
  ['Ittar', 'dropper', 'madder', '/category/itra', 'collection'],
];

function Door({ world, sub, bg, fg, muted, height, children }: { world: World; sub: string; bg: string; fg: string; muted: string; height: number; children: ReactNode }) {
  const t = useT();
  return (
    <Pressable
      onPress={() => router.navigate(`/${world}`)}
      accessibilityRole="button"
      accessibilityLabel={`${WORLDS[world].name}. ${t(sub)}`}
      android_ripple={{ color: C.ripple }}
      style={({ pressed }) => ({ minHeight: height, borderRadius: R.xl, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, overflow: 'hidden', transform: [{ scale: pressed ? 0.99 : 1 }] })}>
      <View style={{ flex: 1, gap: S.sm, paddingVertical: S.xl }}>
        <Txt v="label" style={{ color: muted }}>
          Gopi Prem
        </Txt>
        <Txt v="display" numberOfLines={1} adjustsFontSizeToFit style={{ color: fg, fontSize: 32, lineHeight: 42 }}>
          {WORLDS[world].short}
        </Txt>
        <Txt v="body" style={{ color: muted }}>
          {sub}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: S.xs }}>
          <Txt v="label" style={{ color: fg }}>
            Enter
          </Txt>
          <Icon name="arrow-right" size={18} color={fg} />
        </View>
      </View>
      <View style={{ alignSelf: 'stretch', justifyContent: 'flex-end', alignItems: 'center', marginRight: S.md, paddingBottom: S.md }}>
        {children}
      </View>
    </Pressable>
  );
}

export default function Sansaar() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const user = useApp((s) => s.user);
  const pin = useApp((s) => s.pin);
  const count = useApp((s) => cartCount(s.cart));
  const [pinOpen, setPinOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const place = pin ? stateForPin(pin) : null;
  const art = Math.min(180, width * 0.43);

  return (
    <View style={{ flex: 1, backgroundColor: C.ground, paddingBottom: insets.bottom }}>
      <StatusBar style="dark" />
      <ScrollView scrollEventThrottle={32} onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 8)} contentContainerStyle={{ paddingBottom: S.xl }}>
        <View style={{ paddingTop: insets.top, paddingBottom: S.xl }}>
          <Sky height={insets.top + 188} />
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: S.lg, paddingRight: S.sm, minHeight: 56 }}>
            <BrandMark size={34} />
            <Txt v="titleSm" numberOfLines={1} style={{ flex: 1, color: C.primaryDeep, marginLeft: S.sm }}>
              {STORE.name}
            </Txt>
            <IconButton name="matki" label="Matki" badge={count} onPress={() => router.navigate('/cart')} />
            <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Account, orders and wishlist" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Avatar name={user?.name} photo={user?.photo} gender={user?.gender} size={34} />
            </Pressable>
          </View>
          <View style={{ paddingHorizontal: S.lg, paddingTop: S.lg, gap: S.xs }}>
            <Txt v="display" accessibilityRole="header" style={{ fontSize: 32, lineHeight: 41, color: C.primaryDeep }}>
              Radhe Radhe!
            </Txt>
            <Txt v="body" style={{ color: C.inkSoft }}>
              What would you like to explore today?
            </Txt>
          </View>
        </View>

        <View style={{ paddingHorizontal: S.lg, gap: S.md }}>
          <Door world="care" sub="Medicine and wellness" bg={PALETTES.care.primary} fg="#FFFFFF" muted="#DCF2E1" height={248}>
            <View style={{ alignItems: 'center' }}>
              <Herbs width={art * 0.82} sway gardener leaf="#BFE6A8" tip="#F4D57A" />
            </View>
          </Door>
          <Door world="jhula" sub="Swings for your Laddu Gopal" bg={PALETTES.jhula.primary} fg="#FFFFFF" muted="#FFE1D5" height={248}>
            <Jhula width={art} seat={PALETTES.jhula.primaryDeep} sway gopal gopi />
          </Door>
          <Door world="collection" sub="Braj and Krishna seva essentials" bg={PALETTES.collection.primary} fg="#FFFFFF" muted="#FFF0C2" height={248}>
            <GopiFront width={art * 0.85} pose="aarti" />
          </Door>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -S.lg }} contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingVertical: S.xs }}>
            {SHORTCUTS.map(([label, form, dye, to, world]) => (
              <Pressable key={label} onPress={() => router.push(to)} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ width: 72, alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
                <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: PALETTES[world].primary, backgroundColor: PALETTES[world].stage, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <Packshot form={form} dye={dye} size={form.startsWith('jhula') ? 44 : 50} />
                </View>
                <Txt v="labelSm" numberOfLines={1} style={{ textAlign: 'center', alignSelf: 'stretch' }}>
                  {label}
                </Txt>
              </Pressable>
            ))}
          </ScrollView>
          <SearchPill label="Search all shops" />
          <Pressable android_ripple={{ color: C.ripple }} onPress={() => setPinOpen(true)} accessibilityRole="button" accessibilityLabel={pin ? `Delivering to ${pin}. Change` : 'Set delivery PIN code'} style={[card, { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 60, paddingHorizontal: S.lg, overflow: 'hidden' }]}>
            <Icon name="map-marker-outline" />
            <View style={{ flex: 1 }}>
              <Txt v="labelSm" style={{ color: C.inkMute }}>
                {pin ? 'Deliver to' : 'Delivery location'}
              </Txt>
              <Txt v="label" numberOfLines={1}>
                {pin ? `${place ? `${place} · ` : ''}${pin}` : 'Set your PIN code'}
              </Txt>
            </View>
            <Icon name="chevron-right" color={C.inkMute} />
          </Pressable>
        </View>
        <View style={{ paddingTop: S.lg }}>
          <Carousel slides={HOME_SLIDES} />
        </View>
        <ProductRails />
        <SevaCard />
        <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute, paddingHorizontal: S.xl, paddingTop: S.xl }}>
          Demo catalogue: products, prices and ratings are sample data. Nothing here is medical advice.
        </Txt>
      </ScrollView>
      {/* Once scrolled, keep content from running under the clock; at the top the sky shows through. */}
      {scrolled && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: C.ground }} />}
      <PinSheet visible={pinOpen} onClose={() => setPinOpen(false)} />
    </View>
  );
}
