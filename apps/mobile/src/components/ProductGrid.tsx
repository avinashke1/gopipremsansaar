import { router } from 'expo-router';
import { useState, type ReactElement } from 'react';
import { FlatList, Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Product } from '@/data/catalog';
import { rupees } from '@/lib/pricing';
import { useProducts, type ProductQuery, type Sort } from '@/services/api';
import { R, S, usePal } from '@/theme';

import { ProductCard } from './ProductCard';
import { Chip, EmptyState, Icon, Loading, Txt } from './ui';

const SORTS: [Sort, string][] = [
  ['popular', 'Popular'],
  ['priceAsc', 'Price: low to high'],
  ['priceDesc', 'Price: high to low'],
];
const band = (lo: number, hi: number): [string, [number, number]][] => [
  [`Under ${rupees(lo)}`, [0, lo - 1]],
  [`${rupees(lo)} – ${rupees(hi)}`, [lo, hi]],
  [`Over ${rupees(hi)}`, [hi + 1, 1e9]],
];
const PRICES = { care: band(29900, 49900), jhula: band(250000, 400000), collection: band(14900, 39900) };

/** Filterable, sortable 2-column product list. */
export function ProductGrid({ query, header }: { query: ProductQuery; header?: ReactElement }) {
  const C = usePal();
  const prices = PRICES[query.world ?? 'care'];
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<Sort>('popular');
  const [inStock, setInStock] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const res = useProducts({ ...query, sort, inStock, price: price == null ? null : prices[price][1] });
  const w = (width - S.lg * 2 - S.md) / 2;
  const filtered = inStock || price != null;

  return (
    <FlatList<Product>
      data={res.data ?? []}
      numColumns={2}
      keyExtractor={(p) => p.id}
      columnWrapperStyle={{ gap: S.md, paddingHorizontal: S.lg }}
      contentContainerStyle={{ gap: S.md, paddingBottom: insets.bottom + S.xxl }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ gap: S.sm, paddingTop: S.sm }}>
          {header}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm, paddingHorizontal: S.lg }}>
            <Chip label={`Sort: ${SORTS.find(([k]) => k === sort)?.[1]}`} icon="sort-variant" selected={sort !== 'popular'} onPress={() => setSortOpen(true)} />
            <Chip label="In stock" icon="package-variant-closed" selected={inStock} onPress={() => setInStock(!inStock)} />
            {(query.world ? prices : []).map(([l], i) => (
              <Chip key={l} label={l} selected={price === i} onPress={() => setPrice(price === i ? null : i)} />
            ))}
          </ScrollView>
          {!res.isLoading && (
            <Txt v="bodySm" style={{ paddingHorizontal: S.lg, paddingTop: S.xs }}>
              {res.data?.length ?? 0} {res.data?.length === 1 ? 'product' : 'products'}
            </Txt>
          )}
        </View>
      }
      ListEmptyComponent={
        res.isLoading ? (
          <Loading />
        ) : (
          <EmptyState
            motif="seed"
            title="Nothing matches yet"
            body={filtered ? 'Try removing a filter or widening the price range.' : 'Try another word, a herb name or a range.'}
            action={
              filtered ? (
                <Chip
                  label="Clear filters"
                  icon="close"
                  onPress={() => {
                    setInStock(false);
                    setPrice(null);
                  }}
                />
              ) : query.world && query.q ? (
                <Chip label="Search all shops" icon="magnify" onPress={() => router.setParams({ world: undefined })} />
              ) : undefined
            }
          />
        )
      }
      renderItem={({ item }) => <ProductCard product={item} width={w} />}
      style={{ backgroundColor: C.ground }}
      ListFooterComponent={
        <Modal visible={sortOpen} transparent animationType="slide" onRequestClose={() => setSortOpen(false)} statusBarTranslucent navigationBarTranslucent>
          <Pressable style={{ flex: 1, backgroundColor: C.scrim }} onPress={() => setSortOpen(false)} accessibilityLabel="Close" />
          <View style={{ backgroundColor: C.card, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingTop: S.md, paddingBottom: insets.bottom + S.md }}>
            <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: C.line, marginBottom: S.sm }} />
            <Txt v="title" style={{ paddingHorizontal: S.xl, paddingVertical: S.sm }}>
              Sort by
            </Txt>
            {SORTS.map(([k, l]) => (
              <Pressable
                key={k}
                accessibilityRole="radio"
                accessibilityState={{ checked: sort === k }}
                android_ripple={{ color: C.sunk }}
                onPress={() => {
                  setSort(k);
                  setSortOpen(false);
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.xl, minHeight: 56 }}>
                <Icon name={sort === k ? 'radiobox-marked' : 'radiobox-blank'} color={sort === k ? C.primary : C.inkMute} />
                <Txt v="body">{l}</Txt>
              </Pressable>
            ))}
          </View>
        </Modal>
      }
    />
  );
}
