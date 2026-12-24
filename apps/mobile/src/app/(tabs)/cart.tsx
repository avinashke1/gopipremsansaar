import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { DeliveryEstimate } from '@/components/Pin';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { ProductArt, QtyStepper } from '@/components/ProductCard';
import { Button, Divider, EmptyState, Icon, IconButton, TabHeader, card, Txt } from '@/components/ui';
import { STORE, WORLDS } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { cartCount, useApp } from '@/store/app';
import { C, Pal, PALETTES, R, S } from '@/theme';

export default function Cart() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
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
        <TabHeader title="My Matki" />
        <EmptyState art={<Icon name="matki" size={76} />} title="Your Matki is empty" body="Add from any of our shops, it will wait here." action={<Button title="Start shopping" kind="tonal" onPress={() => router.push('/home')} />} />
      </View>
    );

  const progress = Math.min(1, q.itemTotal / STORE.shipping.freeAbove);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="My Matki">
        <Txt v="bodySm">
          {n} {n === 1 ? 'item' : 'items'}
        </Txt>
      </TabHeader>
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg }}>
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

        {(['care', 'jhula', 'collection'] as const).map((world) => {
          const group = lines.filter((l) => l.product.world === world);
          if (!group.length) return null;
          return (
            <Pal key={world} value={PALETTES[world]}>
              <View style={[card, { paddingHorizontal: S.md }]}>
                <Txt v="titleSm" style={{ color: PALETTES[world].primary, paddingTop: S.md }}>
                  {WORLDS[world].name}
                </Txt>
                {group.map(({ product: p, qty }, i) => {
            const short = qty > p.stock;
            return (
              <View key={p.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', gap: S.md, paddingVertical: S.lg }}>
                  <Pressable onPress={() => router.push(`/product/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.name}>
                    <ProductArt product={p} width={84} height={96} radius={R.md + 4} />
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
                      <Icon name="heart-outline" size={16} color={PALETTES[world].primary} />
                      <Txt v="labelSm" style={{ color: PALETTES[world].primary }}>
                        Save for later
                      </Txt>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
              </View>
            </Pal>
          );
        })}


        <DeliveryEstimate itemTotal={q.itemTotal} />
        <PriceSummary q={q} />
      </ScrollView>

      <View style={{ paddingHorizontal: S.lg, paddingTop: S.sm }}>
        <Pressable
          disabled={stockIssues.length > 0}
          accessibilityRole="button"
          accessibilityState={{ disabled: stockIssues.length > 0 }}
          accessibilityLabel={`Go to checkout, ${q.zone ? 'total' : 'subtotal'} ${rupees(q.total)}`}
          onPress={() => router.push(user ? '/checkout' : { pathname: '/login', params: { next: '/checkout' } })}
          android_ripple={{ color: C.rippleOnDark }}
          style={{ minHeight: 60, borderRadius: R.pill, backgroundColor: stockIssues.length ? C.sunk : C.primary, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, paddingRight: S.sm, overflow: 'hidden' }}>
          <Txt v="button" style={{ flex: 1, color: stockIssues.length ? C.inkMute : C.onPrimary, fontSize: 17 }}>
            Go to checkout
          </Txt>
          <View style={{ backgroundColor: C.primaryDeep, borderRadius: R.pill, paddingHorizontal: S.lg, paddingVertical: 8 }}>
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
