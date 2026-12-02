import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { Packshot } from '@/components/Packshot';
import { DeliveryEstimate } from '@/components/Pin';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { QtyStepper } from '@/components/ProductCard';
import { Button, Divider, EmptyState, Icon, IconButton, TabHeader, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { categoryById } from '@/services/api';
import { cartCount, useApp } from '@/store/app';
import { C, DYES, R, S, shadow } from '@/theme';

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
        <TabHeader title="My cart" />
        <EmptyState title="Your cart is empty" body="Add something from a range you like, it will wait here." action={<Button title="Start shopping" kind="tonal" onPress={() => router.push('/home')} />} />
      </View>
    );

  const progress = Math.min(1, q.itemTotal / STORE.shipping.freeAbove);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="My cart">
        <Txt v="bodySm">
          {n} {n === 1 ? 'item' : 'items'}
        </Txt>
      </TabHeader>
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: 140 }}>
        <View style={{ backgroundColor: C.accentTint, borderRadius: R.md, padding: S.md, gap: S.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
            <Icon name="truck-fast-outline" size={20} color={C.accentInk} />
            <Txt v="label" style={{ color: C.accentInk, flex: 1 }}>
              {q.toFreeShipping > 0 ? `Add ${rupees(q.toFreeShipping)} more for free delivery` : 'You have free delivery on this order'}
            </Txt>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: C.card }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
            <View style={{ height: 6, borderRadius: 3, width: `${progress * 100}%`, backgroundColor: C.accent }} />
          </View>
        </View>

        <View>
          {lines.map(({ product: p, qty }, i) => {
            const short = qty > p.stock;
            const dye = categoryById(p.categoryId)?.dye ?? 'leaf';
            return (
              <View key={p.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', gap: S.md, paddingVertical: S.lg }}>
                  <Pressable android_ripple={{ color: C.ripple }} onPress={() => router.push(`/product/${p.id}`)} style={{ width: 84, height: 84, borderRadius: R.md, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }} accessibilityRole="link" accessibilityLabel={p.name}>
                    <Packshot form={p.form} dye={dye} size={64} />
                  </Pressable>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Txt v="label" numberOfLines={2}>
                          {p.name}
                        </Txt>
                        <Txt v="bodySm" style={{ color: C.inkMute }}>
                          {p.pack}
                        </Txt>
                      </View>
                      <View style={{ marginTop: -12, marginRight: -12 }}>
                        <IconButton name="close" size={20} color={C.inkMute} label={`Remove ${p.name}`} onPress={() => setQty(p.id, 0)} />
                      </View>
                    </View>
                    {short && (
                      <Txt v="bodySm" style={{ color: C.danger }}>
                        {p.stock ? `Only ${p.stock} available. Reduce quantity to continue.` : 'Out of stock. Remove to continue.'}
                      </Txt>
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.sm }}>
                      <QtyStepper value={qty} max={Math.max(1, Math.min(10, p.stock))} onChange={(v) => setQty(p.id, v)} />
                      <Txt v="price" style={{ fontSize: 17 }}>
                        {rupees(p.price * qty)}
                      </Txt>
                    </View>
                    <Pressable android_ripple={{ color: C.ripple }}
                      onPress={() => {
                        if (!wishlist.includes(p.id)) toggleWish(p.id);
                        setQty(p.id, 0);
                      }}
                      hitSlop={8}
                      style={{ alignSelf: 'flex-start', minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 4 }}
                      accessibilityRole="button">
                      <Icon name="heart-outline" size={16} color={C.primary} />
                      <Txt v="labelSm" style={{ color: C.primary }}>
                        Save for later
                      </Txt>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <DeliveryEstimate itemTotal={q.itemTotal} />
        <PriceSummary q={q} />
      </ScrollView>

      <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: 30, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        <Pressable
          disabled={stockIssues.length > 0}
          accessibilityRole="button"
          accessibilityState={{ disabled: stockIssues.length > 0 }}
          accessibilityLabel={`Go to checkout, ${q.zone ? 'total' : 'subtotal'} ${rupees(q.total)}`}
          onPress={() => router.push(user ? '/checkout' : { pathname: '/login', params: { next: '/checkout' } })}
          android_ripple={{ color: C.rippleOnDark }}
          style={{ minHeight: 60, borderRadius: R.lg, backgroundColor: stockIssues.length ? C.sunk : C.primary, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, paddingRight: S.sm, overflow: 'hidden' }}>
          <Txt v="button" style={{ flex: 1, color: stockIssues.length ? C.inkMute : C.onPrimary, fontSize: 17 }}>
            Go to checkout
          </Txt>
          <View style={{ backgroundColor: C.primaryDeep, borderRadius: R.md, paddingHorizontal: S.md, paddingVertical: 6 }}>
            <Txt v="price" style={{ color: C.onPrimary }}>
              {rupees(q.total)}
            </Txt>
          </View>
        </Pressable>
        {!q.zone && (
          <Txt v="labelSm" style={{ textAlign: 'center', color: C.inkMute, marginTop: 6 }}>
            Plus delivery, set your PIN code to see it
          </Txt>
        )}
      </View>
    </View>
  );
}
