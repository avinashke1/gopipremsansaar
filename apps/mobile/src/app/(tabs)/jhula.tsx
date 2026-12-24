// Gopi Prem Jhula: one swing in motion, then choose by the idol's size.
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { Jhula } from '@/components/Jhula';
import { ProductCard } from '@/components/ProductCard';
import { Chip, Loading, SectionTitle, Txt } from '@/components/ui';
import { WorldHeader } from '@/components/WorldHeader';
import { rupees } from '@/lib/pricing';
import { PRODUCTS } from '@/data/catalog';
import { productById, useCategories, useProducts } from '@/services/api';
import { useApp } from '@/store/app';
import { Pal, PALETTES, S } from '@/theme';

const C = PALETTES.jhula;
const SIZES = [0, 1, 2, 3, 4, 5];
const FEATURED = 'jh-vrindavan-3';

export default function JhulaHome() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const setWorld = useApp((s) => s.setWorld);
  const size = useApp((s) => s.idolSize);
  const setSize = useApp((s) => s.setIdolSize);
  const cats = useCategories('jhula');
  const list = useProducts({ world: 'jhula', sort: 'popular', size: size ?? undefined });
  useFocusEffect(useCallback(() => setWorld('jhula'), [setWorld]));
  // The featured swing, or any other if the admin has removed it.
  const hero = productById(FEATURED) ?? PRODUCTS.find((p) => p.world === 'jhula');
  const cardW = (width - S.lg * 2 - S.md) / 2;

  return (
    <Pal value={C}>
      <View style={{ flex: 1, backgroundColor: C.ground, paddingTop: insets.top }}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ paddingBottom: S.xl }}>
          <WorldHeader world="jhula" />
          {hero && (
          <Pressable onPress={() => router.push(`/product/${hero.id}`)} accessibilityRole="link" accessibilityLabel={`${hero.name}, ${rupees(hero.price)}`} style={{ alignItems: 'center', paddingBottom: S.sm }}>
            <Jhula width={Math.min(280, width * 0.68)} seat={C.primary} sway />
            <Txt v="title" style={{ textAlign: 'center', marginTop: S.sm }}>
              {hero.name}
            </Txt>
            <Txt v="bodySm">
              {rupees(hero.price)} for size No. {hero.specs?.size}
            </Txt>
          </Pressable>
          )}

          <SectionTitle title="Your Laddu Gopal's size" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.sm }}>
            <Chip label="All sizes" selected={size == null} onPress={() => setSize(null)} />
            {SIZES.map((n) => (
              <Chip key={n} label={`No. ${n}`} selected={size === n} onPress={() => setSize(n)} />
            ))}
          </ScrollView>

          <SectionTitle title={size == null ? 'All swings' : `Swings that fit No. ${size}`} />
          {list.isLoading ? (
            <Loading />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.md, paddingHorizontal: S.lg }}>
              {list.data?.map((p) => (
                <ProductCard key={p.id} product={p} width={cardW} />
              ))}
            </View>
          )}

          <SectionTitle title="By shape" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, paddingHorizontal: S.lg }}>
            {cats.data?.map((c) => (
              <Chip key={c.id} label={c.name} onPress={() => router.push(`/category/${c.id}`)} />
            ))}
          </View>
        </ScrollView>
      </View>
    </Pal>
  );
}
