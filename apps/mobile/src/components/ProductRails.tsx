// Sansaar's shelves: best sellers per shop, the last order, a daily routine, new and recently viewed.
import { router } from 'expo-router';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';

import { useCatalogUpdates } from '@/lib/catalogSync';
import type { Product } from '@/data/catalog';
import { productById, useProducts } from '@/services/api';
import { useApp } from '@/store/app';
import { C, R, S } from '@/theme';

import { OrderAgain } from './OrderAgain';
import { ProductArt, ProductCard } from './ProductCard';
import { card, SectionTitle, Txt } from './ui';

const ROUTINE: [string, string][] = [
  ['Morning', 'teas-1'],
  ['After meals', 'digestive-1'],
  ['Evening', 'oils-3'],
  ['Night', 'sleep-1'],
];

export function ProductRails() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const { width } = useWindowDimensions();
  const recent = useApp((s) => s.recent);
  const care = useProducts({ world: 'care', flag: 'bestseller', inStock: true });
  const jhula = useProducts({ world: 'jhula', flag: 'bestseller', inStock: true });
  const collection = useProducts({ world: 'collection', flag: 'bestseller', inStock: true });
  const fresh = useProducts({ flag: 'new', inStock: true });
  const seen = recent.map(productById).filter((p): p is Product => !!p);

  return (
    <>
      <Rail title="Best sellers in Ayurveda" data={care.data} onAll={() => router.navigate('/care')} />
      <Rail title="Best selling jhulas" data={jhula.data} onAll={() => router.navigate('/jhula')} />
      <Rail title="Loved from the Collection" data={collection.data} onAll={() => router.navigate('/collection')} />
      <OrderAgain />
      <SectionTitle title="A daily routine" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: S.lg, gap: S.md }}>
        {ROUTINE.map(([when, id]) => {
          const p = productById(id);
          if (!p) return null;
          return (
            <Pressable key={id} onPress={() => router.push(`/product/${id}`)} accessibilityRole="link" accessibilityLabel={`${when}: ${p.name}`} android_ripple={{ color: C.ripple }} style={[card, { width: (width - S.lg * 2 - S.md) / 2, flexDirection: 'row', alignItems: 'center', gap: S.sm, padding: S.sm, overflow: 'hidden' }]}>
              <ProductArt product={p} width={48} height={56} radius={R.md} />
              <View style={{ flex: 1 }}>
                <Txt v="labelSm" style={{ color: C.primary }}>
                  {when}
                </Txt>
                <Txt v="labelMd" numberOfLines={2}>
                  {p.name}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Rail title="New arrivals" data={fresh.data} />
      <Rail title="Recently viewed" data={seen} />
    </>
  );
}

function Rail({ title, data, onAll }: { title: string; data?: Product[]; onAll?: () => void }) {
  if (!data?.length) return null;
  return (
    <>
      <SectionTitle title={title} action={onAll ? 'See all' : undefined} onAction={onAll} />
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.sm }}
        renderItem={({ item }) => <ProductCard product={item} width={164} />}
      />
    </>
  );
}
