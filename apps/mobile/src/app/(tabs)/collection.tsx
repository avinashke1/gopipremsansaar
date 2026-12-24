// Gopi Prem Collection: search, top products, range tiles, then two-up product cards.
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { Image, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { Carousel, topSlides } from '@/components/Carousel';
import { Packshot } from '@/components/Packshot';
import { ProductCard } from '@/components/ProductCard';
import { SearchPill } from '@/components/SearchPill';
import { Loading, SectionTitle, Txt } from '@/components/ui';
import { WorldHeader } from '@/components/WorldHeader';
import { PRODUCTS } from '@/data/catalog';
import { photosOf } from '@/data/photos';
import { API } from '@/lib/server';
import { useCategories, useProducts } from '@/services/api';
import { useApp } from '@/store/app';
import { Pal, PALETTES, S } from '@/theme';

const C = PALETTES.collection;

export default function Collection() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardW = (width - S.lg * 2 - S.md) / 2;
  const setWorld = useApp((s) => s.setWorld);
  const cats = useCategories('collection');
  const all = useProducts({ world: 'collection', sort: 'popular' });
  useFocusEffect(useCallback(() => setWorld('collection'), [setWorld]));

  return (
    <Pal value={C}>
      <View style={{ flex: 1, backgroundColor: C.ground, paddingTop: insets.top }}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ paddingBottom: S.xl }}>
          <WorldHeader world="collection" />
          <View style={{ paddingHorizontal: S.lg, paddingVertical: S.md }}>
            <SearchPill label="Search the Collection" world="collection" />
          </View>
          <Carousel slides={topSlides()} />
          <SectionTitle title="Shop by range" />
          {/* Picture tiles, so the ranges never read as past or suggested searches. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: S.lg, rowGap: S.md }}>
            {cats.data?.map((c) => {
              const first = PRODUCTS.find((p) => p.categoryId === c.id);
              const photo = c.photo ? { uri: API + c.photo } : first && photosOf(first)?.[0];
              return (
                <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} accessibilityRole="link" accessibilityLabel={c.name} style={({ pressed }) => ({ width: (width - S.lg * 2) / 4, alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
                  <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: C.primary, backgroundColor: C.stage, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {photo ? <Image source={photo} style={{ width: 68, height: 68 }} /> : <Packshot form={c.form} dye={c.dye} size={46} />}
                  </View>
                  <Txt v="labelSm" numberOfLines={3} style={{ textAlign: 'center', paddingHorizontal: 2 }}>
                    {c.name}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          <SectionTitle title="All products" />
          {all.isLoading ? (
            <Loading />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: S.lg, gap: S.md }}>
              {all.data?.map((p) => (
                <ProductCard key={p.id} product={p} width={cardW} />
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Pal>
  );
}
