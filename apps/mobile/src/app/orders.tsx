import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { ProductArt } from '@/components/ProductCard';
import { AppBar, Button, card, Chip, EmptyState, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { productById } from '@/services/api';
import { isDelivered, stageName, useApp, useMyOrders } from '@/store/app';
import { refreshOrders } from '@/lib/actions';
import { useLocale } from '@/lib/useT';
import { C, R, S } from '@/theme';

const FILTERS = ['All', 'In progress', 'Delivered'] as const;
const itemCount = (lines: { qty: number }[]) => lines.reduce((a, l) => a + l.qty, 0);

export default function Orders() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const locale = useLocale();
  const orders = useMyOrders();
  const reorder = useApp((s) => s.reorder);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  useFocusEffect(useCallback(() => { refreshOrders().catch(() => {}); }, []));
  const shown = orders.filter((o) => filter === 'All' || (filter === 'Delivered') === isDelivered(o));

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="My orders" />
      <FlatList
        data={shown}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: S.lg, gap: S.md, paddingBottom: insets.bottom + S.lg }}
        ListHeaderComponent={
          orders.length ? (
            <View style={{ flexDirection: 'row', gap: S.sm, marginBottom: S.xs }}>
              {FILTERS.map((f) => (
                <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
              ))}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          orders.length ? (
            <EmptyState motif="seed" title={`No ${filter.toLowerCase()} orders`} body="Orders move here as their status changes." />
          ) : (
            <EmptyState motif="seed" title="No orders yet" body="When you place an order it will appear here with live tracking." action={<Button title="Start shopping" kind="tonal" onPress={() => router.replace('/home')} />} />
          )
        }
        renderItem={({ item: o }) => {
          const delivered = isDelivered(o);
          const items = o.lines.map((l) => productById(l.productId)).filter((p) => !!p);
          return (
            <View style={[card, { padding: S.lg, gap: S.md }]}>
              <Pressable onPress={() => router.push(`/order/${o.id}`)} accessibilityRole="link" accessibilityLabel={`Order ${o.number}, ${stageName(o)}`} style={({ pressed }) => ({ gap: S.md, opacity: pressed ? 0.8 : 1 })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.sm }}>
                  <View style={{ flex: 1 }}>
                    <Txt v="titleSm">{o.number}</Txt>
                    <Txt v="bodySm">
                      {new Date(o.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })} · {itemCount(o.lines)} {itemCount(o.lines) === 1 ? 'item' : 'items'}
                    </Txt>
                  </View>
                  <View style={{ backgroundColor: delivered ? C.successTint : C.accentTint, borderRadius: R.pill, paddingHorizontal: S.sm, paddingVertical: 2 }}>
                    <Txt v="labelSm" style={{ color: delivered ? C.success : C.accentInk }}>
                      {stageName(o)}
                    </Txt>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
                  {items.slice(0, 4).map((p) => (
                    <ProductArt key={p.id} product={p} width={52} height={60} radius={R.md} />
                  ))}
                  {items.length > 4 && <Txt v="label" style={{ color: C.inkSoft }}>+{items.length - 4}</Txt>}
                  <View style={{ flex: 1 }} />
                  <Txt v="priceMd" style={{ fontSize: 18 }}>
                    {rupees(o.total)}
                  </Txt>
                </View>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: S.sm }}>
                <Button title={delivered ? 'View details' : 'Track order'} kind="outlined" style={{ flex: 1, minHeight: 44 }} onPress={() => router.push(`/order/${o.id}`)} />
                <Button
                  title="Order again"
                  icon="refresh"
                  style={{ flex: 1, minHeight: 44 }}
                  onPress={() => {
                    reorder(o);
                    router.push('/cart');
                  }}
                />
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
