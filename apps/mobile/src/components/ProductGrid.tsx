import { useState, type ReactElement } from 'react';
import { FlatList, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Product } from '@/data/catalog';
import { rupees } from '@/lib/pricing';
import { useProducts, type ProductQuery, type Sort } from '@/services/api';
import { C, S } from '@/theme';

import { ProductCard } from './ProductCard';
import { Chip, EmptyState, Loading, Txt } from './ui';

const SORTS: [Sort, string][] = [
  ['popular', 'Popular'],
  ['priceAsc', 'Price: low to high'],
  ['priceDesc', 'Price: high to low'],
];
const PRICES: [string, [number, number]][] = [
  [`Under ${rupees(29900)}`, [0, 29899]],
  [`${rupees(29900)} – ${rupees(49900)}`, [29900, 49900]],
  [`Over ${rupees(49900)}`, [49901, 1e9]],
];

/** Filterable, sortable 2-column product list. */
export function ProductGrid({ query, header }: { query: ProductQuery; header?: ReactElement }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<Sort>('popular');
  const [inStock, setInStock] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const res = useProducts({ ...query, sort, inStock, price: price == null ? null : PRICES[price][1] });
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
            {SORTS.map(([k, l]) => (
              <Chip key={k} label={l} selected={sort === k} onPress={() => setSort(k)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm, paddingHorizontal: S.lg }}>
            <Chip label="In stock" icon="package-variant-closed" selected={inStock} onPress={() => setInStock(!inStock)} />
            {PRICES.map(([l], i) => (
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
            motif="sprig"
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
              ) : undefined
            }
          />
        )
      }
      renderItem={({ item }) => <ProductCard product={item} width={w} />}
      style={{ backgroundColor: C.cotton }}
    />
  );
}
