import { router } from 'expo-router';
import { FlatList, useWindowDimensions, View } from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import { Button, EmptyState, TabHeader, Txt } from '@/components/ui';
import type { Product } from '@/data/catalog';
import { productById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, S } from '@/theme';

export default function Wishlist() {
  const { width } = useWindowDimensions();
  const ids = useApp((s) => s.wishlist);
  const items = ids.map(productById).filter((p): p is Product => !!p);
  const w = (width - S.lg * 2 - S.md) / 2;
  return (
    <View style={{ flex: 1, backgroundColor: C.cotton }}>
      <TabHeader title="Wishlist">
        {items.length > 0 && (
          <Txt v="bodySm" style={{ color: C.onLeafSoft }}>
            {items.length} saved {items.length === 1 ? 'item' : 'items'}
          </Txt>
        )}
      </TabHeader>
      <FlatList
        data={items}
        numColumns={2}
        keyExtractor={(p) => p.id}
        columnWrapperStyle={{ gap: S.md }}
        contentContainerStyle={{ padding: S.lg, gap: S.md }}
        renderItem={({ item }) => <ProductCard product={item} width={w} />}
        ListEmptyComponent={
          <EmptyState
            motif="rosette"
            title="Nothing saved yet"
            body="Tap the heart on any product to keep it here for later."
            action={<Button title="Explore ranges" kind="tonal" onPress={() => router.push('/categories')} />}
          />
        }
      />
    </View>
  );
}
