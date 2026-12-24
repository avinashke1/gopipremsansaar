// Gopi Prem Ayurveda: search, ranges, carousel, then two-up product cards.
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { CARE_SLIDES, Carousel } from '@/components/Carousel';
import { ProductCard } from '@/components/ProductCard';
import { SearchPill } from '@/components/SearchPill';
import { Chip, Loading, SectionTitle } from '@/components/ui';
import { WorldHeader } from '@/components/WorldHeader';
import type { Product } from '@/data/catalog';
import { productById, useCategories, useProducts } from '@/services/api';
import { useApp, useMyOrders } from '@/store/app';
import { Pal, PALETTES, S } from '@/theme';

const C = PALETTES.care;

export default function Care() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardW = (width - S.lg * 2 - S.md) / 2;
  const setWorld = useApp((s) => s.setWorld);
  const orders = useMyOrders();
  const cats = useCategories('care');
  const popular = useProducts({ world: 'care', sort: 'popular', inStock: true });
  const fresh = useProducts({ world: 'care', flag: 'new' });
  useFocusEffect(useCallback(() => setWorld('care'), [setWorld]));

  // What this shopper has bought before, newest order first.
  const refill = [...new Set(orders.flatMap((o) => o.lines.map((l) => l.productId)))]
    .map(productById)
    .filter((p): p is Product => !!p && p.world === 'care')
    .slice(0, 4);

  const rows = (title: string, data: Product[] | undefined, loading: boolean) => (
    <>
      <SectionTitle title={title} />
      {loading ? (
        <Loading />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: S.lg, gap: S.md }}>
          {data?.map((p) => (
            <ProductCard key={p.id} product={p} width={cardW} />
          ))}
        </View>
      )}
    </>
  );

  return (
    <Pal value={C}>
      <View style={{ flex: 1, backgroundColor: C.ground, paddingTop: insets.top }}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ paddingBottom: S.xl }}>
          <WorldHeader world="care" />
          <View style={{ paddingHorizontal: S.lg, paddingVertical: S.md }}>
            <SearchPill label="Search by herb or concern" world="care" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.sm }}>
            <Chip label="All ranges" icon="view-grid-outline" onPress={() => router.push('/categories')} />
            {cats.data?.map((c) => (
              <Chip key={c.id} label={c.name} onPress={() => router.push(`/category/${c.id}`)} />
            ))}
          </ScrollView>
          <View style={{ paddingTop: S.lg }}>
            <Carousel slides={CARE_SLIDES} />
          </View>
          {refill.length > 0 && rows('Refill what you use', refill, false)}
          {rows('Popular picks', popular.data?.slice(0, 8), popular.isLoading)}
          {rows('New arrivals', fresh.data?.slice(0, 6), fresh.isLoading)}
        </ScrollView>
      </View>
    </Pal>
  );
}
