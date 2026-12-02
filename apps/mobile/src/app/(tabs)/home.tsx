import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { PinSheet } from '@/components/Pin';
import { ProductCard, StampAdd } from '@/components/ProductCard';
import { card, Divider, Dots, Icon, Loading, SectionTitle, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import type { Form, Product } from '@/data/catalog';
import { stateForPin } from '@/lib/pinState';
import { rupees } from '@/lib/pricing';
import { categoryById, productById, useCategories, useProducts } from '@/services/api';
import { mockStage, TRACKING_STAGES, useApp } from '@/store/app';
import { C, DYES, type Dye, R, S } from '@/theme';

const OFFERS: { kicker: string; title: string; cta: string; dye: Dye; to: string; packs: [Form, Dye][] }[] = [
  { kicker: 'On every order', title: `Free delivery above ${rupees(STORE.shipping.freeAbove)}`, cta: 'Shop bestsellers', dye: 'leaf', to: '/search', packs: [['jar', 'leaf'], ['bottle', 'gold']] },
  { kicker: 'Winter teas', title: 'Tulsi, ginger and kahwa', cta: 'Shop teas', dye: 'gold', to: '/category/teas', packs: [['box', 'gold'], ['pouch', 'madder']] },
  { kicker: 'Abhyanga', title: 'Oils for the daily massage', cta: 'Shop oils', dye: 'bark', to: '/category/oils', packs: [['bottle', 'bark'], ['dropper', 'gold']] },
];

const RITUAL: [string, string][] = [
  ['Morning', 'teas-1'],
  ['After meals', 'digestive-1'],
  ['Evening', 'oils-3'],
  ['Night', 'sleep-1'],
];

export default function Home() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pin = useApp((s) => s.pin);
  const recent = useApp((s) => s.recent);
  const [pinOpen, setPinOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const cats = useCategories();
  const best = useProducts({ flag: 'bestseller' });
  const fresh = useProducts({ flag: 'new' });
  const popular = useProducts({ sort: 'popular', inStock: true });
  const cardW = 168;
  const offerW = width - S.lg * 2;
  const place = pin ? stateForPin(pin) : null;

  return (
    // Status bar area stays solid ground so scrolled content never sits under the system icons.
    <View style={{ flex: 1, backgroundColor: C.ground, paddingTop: insets.top }}>
      <StatusBar style="dark" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: S.xxl + S.lg }}>
        <View style={{ paddingTop: S.sm, paddingHorizontal: S.lg, gap: S.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 44 }}>
            <BrandMark size={34} />
            <Txt v="title" style={{ color: C.primary, flex: 1, fontSize: 22, lineHeight: 28 }}>
              {STORE.name}
            </Txt>
          </View>
          <Pressable android_ripple={{ color: C.ripple }} onPress={() => setPinOpen(true)} accessibilityRole="button" accessibilityLabel={pin ? `Delivering to ${pin}. Change` : 'Set delivery PIN code'} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 48 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="map-marker" size={20} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="labelSm" style={{ color: C.inkMute }}>
                {pin ? 'Deliver to' : 'Delivery location'}
              </Txt>
              <Txt v="label" numberOfLines={1}>
                {pin ? `${place ? `${place} · ` : ''}${pin}` : 'Set your PIN code'}
              </Txt>
            </View>
            <Icon name="chevron-right" size={22} color={C.inkSoft} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/search')}
            accessibilityRole="search"
            accessibilityLabel="Search products"
            android_ripple={{ color: C.ripple }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, height: 52, borderRadius: 16, backgroundColor: C.sunk, paddingHorizontal: S.lg, overflow: 'hidden' }}>
            <Icon name="magnify" color={C.inkSoft} />
            <Txt v="body" style={{ color: C.inkMute }}>
              Search oils, churna, teas, herbs
            </Txt>
          </Pressable>
        </View>

        <FlatList
          data={OFFERS}
          horizontal
          snapToInterval={offerW + S.sm}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.sm, paddingTop: S.xl }}
          keyExtractor={(o) => o.title}
          onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / (offerW + S.sm)))}
          renderItem={({ item }) => {
            const d = DYES[item.dye];
            return (
              <Pressable onPress={() => router.push(item.to as '/search')} accessibilityRole="link" android_ripple={{ color: C.ripple }} style={{ width: offerW, height: 164, borderRadius: R.lg, backgroundColor: d.tint, overflow: 'hidden', flexDirection: 'row' }}>
                <View style={{ flex: 1.3, padding: S.lg, justifyContent: 'space-between' }}>
                  <View style={{ gap: 2 }}>
                    <Txt v="labelSm" style={{ color: d.deep }}>
                      {item.kicker}
                    </Txt>
                    <Txt v="headline" style={{ color: d.deep, fontSize: 22, lineHeight: 27 }}>
                      {item.title}
                    </Txt>
                  </View>
                  <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.primary, borderRadius: R.pill, paddingHorizontal: S.md, paddingVertical: 6 }}>
                    <Txt v="labelMd" style={{ color: C.onPrimary }}>
                      {item.cta}
                    </Txt>
                    <Icon name="arrow-right" size={16} color={C.onPrimary} />
                  </View>
                </View>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 4 }}>
                  {item.packs.map(([f, dy], k) => (
                    <View key={k} style={{ marginHorizontal: -10 }}>
                      <Packshot form={f} dye={dy} size={k === 0 ? 96 : 74} />
                    </View>
                  ))}
                </View>
              </Pressable>
            );
          }}
        />
        <Dots n={OFFERS.length} i={slide} label={`Offer ${slide + 1} of ${OFFERS.length}`} style={{ alignSelf: 'center', marginTop: S.md }} />

        <SectionTitle title="Categories" action="See all" onAction={() => router.push('/categories')} />
        {cats.isLoading ? (
          <Loading />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.xs }}>
            {cats.data
              ?.filter((c) => c.featured)
              .map((c) => {
                const d = DYES[c.dye];
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => router.push(`/category/${c.id}`)}
                    accessibilityRole="link"
                    style={({ pressed }) => ({ width: 100, height: 112, borderRadius: R.lg, backgroundColor: d.tint, borderWidth: 1, borderColor: d.ink + '40', alignItems: 'center', justifyContent: 'space-between', paddingTop: S.sm, paddingBottom: S.sm, paddingHorizontal: 6, opacity: pressed ? 0.8 : 1 })}>
                    <Packshot form={c.form} dye={c.dye} size={50} />
                    <Txt v="labelSm" numberOfLines={2} style={{ color: d.deep, textAlign: 'center' }}>
                      {c.name}
                    </Txt>
                  </Pressable>
                );
              })}
          </ScrollView>
        )}

        <Trending width={width} />

        <OrderAgain />

        <Rail title="Bestsellers" data={best.data} loading={best.isLoading} cardW={cardW} onAll={() => router.push('/search')} />

        <View style={{ marginTop: S.xl, paddingHorizontal: S.lg, gap: S.md }}>
          <View style={{ gap: 2 }}>
            <Txt v="title">A daily ritual</Txt>
            <Txt v="bodySm">One product for each part of the day, from our team’s picks.</Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.md }}>
            {RITUAL.map(([when, id]) => {
              const p = productById(id);
              if (!p) return null;
              const dye = categoryById(p.categoryId)?.dye ?? 'leaf';
              return (
                <Pressable
                  key={id}
                  onPress={() => router.push(`/product/${id}`)}
                  accessibilityRole="link"
                  android_ripple={{ color: C.ripple }}
                  style={[card, { width: (width - S.lg * 2 - S.md) / 2, flexDirection: 'row', alignItems: 'center', gap: S.sm, padding: S.sm, overflow: 'hidden' }]}>
                  <View style={{ backgroundColor: DYES[dye].tint, borderRadius: R.md }}>
                    <Packshot form={p.form} dye={dye} size={46} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt v="labelSm" style={{ color: C.accentInk }}>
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
        </View>

        <Rail title="New arrivals" data={fresh.data} loading={fresh.isLoading} cardW={cardW} />
        {recent.length > 0 && <Rail title="Recently viewed" data={recent.map(productById).filter((p): p is Product => !!p)} cardW={cardW} />}

        <SectionTitle title="Popular right now" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.md, paddingHorizontal: S.lg }}>
          {popular.data?.slice(0, 6).map((p) => (
            <ProductCard key={p.id} product={p} width={(width - S.lg * 2 - S.md) / 2} />
          ))}
        </View>

        <View style={{ marginTop: S.xxl, paddingHorizontal: S.lg, gap: S.sm }}>
          <Divider />
          <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute }}>
            Demo catalogue: products, prices and ratings are sample data, not real medicines. Nothing here is medical advice.
          </Txt>
        </View>
        <PinSheet visible={pinOpen} onClose={() => setPinOpen(false)} />
      </ScrollView>
    </View>
  );
}

/** Trending now: wide snapping cards with a rank, so the carousel reads differently from the product rails. */
function Trending({ width }: { width: number }) {
  const res = useProducts({ sort: 'trending', inStock: true });
  const [i, setI] = useState(0);
  const w = width - S.lg * 2 - 36;
  const items = res.data?.slice(0, 8) ?? [];
  if (res.isLoading) return <Loading />;
  return (
    <>
      <SectionTitle title="Trending now" action="See all" onAction={() => router.push('/search')} />
      <FlatList
        data={items}
        horizontal
        snapToInterval={w + S.md}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingTop: S.xs, paddingBottom: S.md }}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / (w + S.md)))}
        renderItem={({ item: p, index }) => {
          const dye = categoryById(p.categoryId)?.dye ?? 'leaf';
          const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
          return (
            <View style={[card, { width: w, flexDirection: 'row', padding: S.md, gap: S.md }]}>
              <Pressable android_ripple={{ color: C.ripple }} onPress={() => router.push(`/product/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.name} style={{ width: 116, height: 132, borderRadius: R.md, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }}>
                <Packshot form={p.form} dye={dye} size={92} />
              </Pressable>
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                <View style={{ gap: 4 }}>
                  <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.accentTint, borderRadius: R.pill, paddingHorizontal: 8, paddingVertical: 1 }}>
                    <Icon name="trending-up" size={14} color={C.accentInk} />
                    <Txt v="labelSm" style={{ color: C.accentInk }}>
                      #{index + 1} Trending
                    </Txt>
                  </View>
                  <Txt v="label" numberOfLines={2}>
                    {p.name}
                  </Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon name="star" size={13} color={C.accent} />
                    <Txt v="labelSm" style={{ color: C.inkSoft }}>
                      {p.rating.toFixed(1)} · {p.ratingCount} sample ratings
                    </Txt>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <View>
                    {off > 0 && (
                      <Txt v="labelSm" style={{ color: C.success }}>
                        {off}% off
                      </Txt>
                    )}
                    <Txt v="priceMd" style={{ fontSize: 18, lineHeight: 22 }}>
                      {rupees(p.price)}
                    </Txt>
                  </View>
                  <StampAdd product={p} />
                </View>
              </View>
            </View>
          );
        }}
      />
      <Dots n={items.length} i={i} label={`Trending ${i + 1} of ${items.length}`} style={{ alignSelf: 'center' }} />
    </>
  );
}

/** Last order with a one-tap reorder, for repeat buyers. Hidden until there is an order. */
function OrderAgain() {
  const order = useApp((s) => s.orders[0]);
  const reorder = useApp((s) => s.reorder);
  if (!order) return null;
  const stage = TRACKING_STAGES[mockStage(order)];
  const items = order.lines.map((l) => ({ l, p: productById(l.productId) })).filter((x) => x.p);
  const extra = order.lines.length - 3;
  return (
    <>
      <SectionTitle title="Order again" action="My orders" onAction={() => router.push('/orders')} />
      <View style={[card, { marginHorizontal: S.lg, padding: S.lg, gap: S.md }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Txt v="labelSm" style={{ color: stage === 'Delivered' ? C.success : C.accentInk }}>
              {stage}
            </Txt>
            <Txt v="bodySm">{new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</Txt>
          </View>
          <Txt v="labelSm" style={{ color: C.inkMute }}>
            {order.number}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
          {items.slice(0, 3).map(({ p }) => {
            const dye = categoryById(p!.categoryId)?.dye ?? 'leaf';
            return (
              <View key={p!.id} style={{ width: 56, height: 56, borderRadius: R.md, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }}>
                <Packshot form={p!.form} dye={dye} size={42} />
              </View>
            );
          })}
          {extra > 0 && <Txt v="label" style={{ color: C.inkSoft }}>+{extra} more</Txt>}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Txt v="labelSm" style={{ color: C.inkMute }}>
              Order total
            </Txt>
            <Txt v="priceMd" style={{ fontSize: 18 }}>
              {rupees(order.total)}
            </Txt>
          </View>
          <Pressable
            onPress={() => {
              reorder(order);
              router.push('/cart');
            }}
            accessibilityRole="button" android_ripple={{ color: C.rippleOnDark }} style={{ backgroundColor: C.primary, borderRadius: R.md, paddingHorizontal: S.lg, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
            <Icon name="refresh" size={18} color={C.onPrimary} />
            <Txt v="label" style={{ color: C.onPrimary }}>
              Order again
            </Txt>
          </Pressable>
        </View>
      </View>
    </>
  );
}

function Rail({ title, data, loading, cardW, onAll }: { title: string; data?: Product[]; loading?: boolean; cardW: number; onAll?: () => void }) {
  return (
    <>
      <SectionTitle title={title} action={onAll ? 'See all' : undefined} onAction={onAll} />
      {loading ? (
        <Loading />
      ) : (
        <FlatList
          data={data}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingTop: S.xs, paddingBottom: S.md }}
          renderItem={({ item }) => <ProductCard product={item} width={cardW} />}
        />
      )}
    </>
  );
}
