// Last order with a one-tap reorder, for repeat buyers. Hidden until there is an order.
import { router } from 'expo-router';
import { View } from 'react-native';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { rupees } from '@/lib/pricing';
import { productById } from '@/services/api';
import { stageName, useApp, useMyOrders } from '@/store/app';
import { R, S, usePal } from '@/theme';

import { ProductArt } from './ProductCard';
import { Button, card, SectionTitle, Txt } from './ui';

export function OrderAgain() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const C = usePal();
  const order = useMyOrders()[0];
  const reorder = useApp((s) => s.reorder);
  if (!order) return null;
  const items = order.lines.map((l) => productById(l.productId)).filter((p) => !!p);
  return (
    <>
      <SectionTitle title="Order again" action="My orders" onAction={() => router.push('/orders')} />
      <View style={[card, { marginHorizontal: S.lg, padding: S.lg, gap: S.md }]}>
        <Txt v="labelSm" style={{ color: C.inkSoft }}>
          {order.number} · {stageName(order)}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
          {items.slice(0, 3).map((p) => (
            <ProductArt key={p.id} product={p} width={56} height={64} radius={R.md} />
          ))}
          <View style={{ flex: 1 }} />
          <Txt v="price">{rupees(order.total)}</Txt>
        </View>
        <Button
          title="Order again"
          icon="refresh"
          kind="tonal"
          onPress={() => {
            reorder(order);
            router.push('/cart');
          }}
        />
      </View>
    </>
  );
}
