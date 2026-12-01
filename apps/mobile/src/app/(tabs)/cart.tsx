import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { Packshot } from '@/components/Packshot';
import { DeliveryEstimate } from '@/components/Pin';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { PACK_GROUND, QtyStepper } from '@/components/ProductCard';
import { Button, EmptyState, Icon, Price, TabHeader, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { categoryById } from '@/services/api';
import { cartCount, useApp } from '@/store/app';
import { C, R, S, shadow } from '@/theme';

export default function Cart() {
  const cart = useApp((s) => s.cart);
  const pin = useApp((s) => s.pin);
  const user = useApp((s) => s.user);
  const setQty = useApp((s) => s.setQty);
  const toggleWish = useApp((s) => s.toggleWish);
  const wishlist = useApp((s) => s.wishlist);
  const lines = cartLines(cart);
  const q = quoteFor(lines, pin);
  const stockIssues = lines.filter((l) => l.qty > l.product.stock);
  const n = cartCount(cart);

  if (!lines.length)
    return (
      <View style={{ flex: 1, backgroundColor: C.ground }}>
        <TabHeader title="Cart" />
        <EmptyState title="Your cart is empty" body="Add something from a range you like, it will wait here." action={<Button title="Start shopping" kind="tonal" onPress={() => router.push('/home')} />} />
      </View>
    );

  const progress = Math.min(1, q.itemTotal / STORE.shipping.freeAbove);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="Cart">
        <Txt v="bodySm" style={{ color: C.onNightSoft }}>
          {n} {n === 1 ? 'item' : 'items'}
        </Txt>
      </TabHeader>
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.md, paddingBottom: 120 }}>
        <View style={{ backgroundColor: C.marigoldTint, borderRadius: R.md, padding: S.md, gap: S.sm }}>
          <Txt v="label" style={{ color: C.marigoldInk }}>
            {q.toFreeShipping > 0 ? `Add ${rupees(q.toFreeShipping)} more for free delivery` : 'You have free delivery on this order'}
          </Txt>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: '#E6D3A3' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
            <View style={{ height: 6, borderRadius: 3, width: `${progress * 100}%`, backgroundColor: C.marigold }} />
          </View>
        </View>

        {lines.map(({ product: p, qty }) => {
          const short = qty > p.stock;
          return (
            <View key={p.id} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: S.md, flexDirection: 'row', gap: S.md }, shadow]}>
              <Pressable onPress={() => router.push(`/product/${p.id}`)} style={{ width: 84, height: 96, borderRadius: R.md, backgroundColor: PACK_GROUND, alignItems: 'center', justifyContent: 'flex-end' }} accessibilityRole="link" accessibilityLabel={p.name}>
                <Packshot form={p.form} dye={categoryById(p.categoryId)?.dye ?? 'leaf'} size={70} />
              </Pressable>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt v="label" numberOfLines={2}>
                  {p.name}
                </Txt>
                <Txt v="bodySm">{p.pack}</Txt>
                <Price price={p.price} mrp={p.mrp} />
                {short && (
                  <Txt v="bodySm" style={{ color: C.sindoor }}>
                    {p.stock ? `Only ${p.stock} available. Reduce quantity to continue.` : 'Out of stock. Remove to continue.'}
                  </Txt>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                  <QtyStepper value={qty} max={Math.max(1, Math.min(10, p.stock))} onChange={(v) => setQty(p.id, v)} />
                  <Pressable
                    onPress={() => {
                      if (!wishlist.includes(p.id)) toggleWish(p.id);
                      setQty(p.id, 0);
                    }}
                    style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    accessibilityRole="button">
                    <Icon name="heart-outline" size={18} color={C.inkSoft} />
                    <Txt v="labelSm">Save for later</Txt>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}

        <DeliveryEstimate itemTotal={q.itemTotal} />
        <PriceSummary q={q} />
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, padding: S.md, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
        <View style={{ flex: 1 }}>
          <Txt v="price" style={{ fontSize: 20, lineHeight: 26 }}>
            {rupees(q.total)}
          </Txt>
          <Txt v="bodySm">{q.zone ? 'Total payable' : 'Plus delivery'}</Txt>
        </View>
        <Button
          title="Checkout"
          icon="lock-outline"
          disabled={stockIssues.length > 0}
          style={{ flex: 1.3 }}
          onPress={() => router.push(user ? '/checkout' : { pathname: '/login', params: { next: '/checkout' } })}
        />
      </View>
    </View>
  );
}
