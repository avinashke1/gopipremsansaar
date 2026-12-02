import { router } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';

import { Packshot } from '@/components/Packshot';
import { StampAdd, WishHeart } from '@/components/ProductCard';
import { Button, card, Divider, EmptyState, Price, TabHeader, Txt } from '@/components/ui';
import type { Product } from '@/data/catalog';
import { categoryById, productById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, DYES, R, S } from '@/theme';

export default function Wishlist() {
  const ids = useApp((s) => s.wishlist);
  const cart = useApp((s) => s.cart);
  const add = useApp((s) => s.addToCart);
  const items = ids.map(productById).filter((p): p is Product => !!p);
  const addable = items.filter((p) => p.stock > 0 && !cart[p.id]);

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="Wishlist">
        {items.length > 0 && (
          <Txt v="bodySm">
            {items.length} saved {items.length === 1 ? 'item' : 'items'}
          </Txt>
        )}
      </TabHeader>
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: S.lg, paddingBottom: S.xxl + S.xl }}
        ItemSeparatorComponent={() => <Divider />}
        renderItem={({ item: p }) => {
          const dye = categoryById(p.categoryId)?.dye ?? 'leaf';
          return (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.md }}>
              <Pressable onPress={() => router.push(`/product/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.name} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.md, opacity: pressed ? 0.8 : 1 })}>
                <View style={{ width: 72, height: 72, borderRadius: R.md, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }}>
                  <Packshot form={p.form} dye={dye} size={56} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="label" numberOfLines={2}>
                    {p.name}
                  </Txt>
                  <Txt v="bodySm" style={{ color: C.inkMute }}>
                    {p.pack}
                  </Txt>
                  <Price price={p.price} mrp={p.mrp} />
                </View>
              </Pressable>
              <View style={{ alignItems: 'flex-end', gap: S.xs }}>
                <View style={{ marginTop: -8, marginRight: -8 }}>
                  <WishHeart id={p.id} />
                </View>
                <StampAdd product={p} size={36} />
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          addable.length > 1 ? (
            <View style={[card, { marginTop: S.lg, padding: S.md }]}>
              <Button title={`Add all ${addable.length} to cart`} icon="cart-plus" onPress={() => addable.forEach((p) => add(p.id))} />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            motif="leaf"
            title="Nothing saved yet"
            body="Tap the heart on any product to keep it here for later."
            action={<Button title="Explore ranges" kind="tonal" onPress={() => router.push('/categories')} />}
          />
        }
      />
    </View>
  );
}
