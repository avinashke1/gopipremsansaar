import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LotusBorder, BrandMark, PondField } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { PinSheet } from '@/components/Pin';
import { PACK_GROUND, ProductCard } from '@/components/ProductCard';
import { Icon, Loading, SectionTitle, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import type { Form, Product } from '@/data/catalog';
import { rupees } from '@/lib/pricing';
import { categoryById, productById, useCategories, useProducts } from '@/services/api';
import { useApp } from '@/store/app';
import { C, DYES, type Dye, R, S } from '@/theme';

const OFFERS: { title: string; body: string; cta: string; dye: Dye; to: string; packs: [Form, Dye][] }[] = [
  { title: `Free delivery above ${rupees(STORE.shipping.freeAbove)}`, body: 'Across every range, to any serviceable PIN code.', cta: 'Shop bestsellers', dye: 'leaf', to: '/search', packs: [['jar', 'leaf'], ['bottle', 'gold']] },
  { title: 'Herbal teas for the season', body: 'Tulsi ginger, kahwa, hibiscus rose and more.', cta: 'Shop teas', dye: 'gold', to: '/category/teas', packs: [['box', 'gold'], ['pouch', 'madder']] },
  { title: 'The abhyanga shelf', body: 'Traditional oils for the daily massage ritual.', cta: 'Shop oils', dye: 'madder', to: '/category/oils', packs: [['bottle', 'madder'], ['dropper', 'gold']] },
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
  const cardW = 164;
  const offerW = width - S.lg * 2;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ground }} contentContainerStyle={{ paddingBottom: S.xxl }}>
      <View style={{ backgroundColor: C.night, paddingTop: insets.top + S.sm }}>
        <View style={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 48 }}>
            <BrandMark size={36} ground={C.nightMid} />
            <Txt v="headline" style={{ color: C.onNight, flex: 1 }}>
              {STORE.name}
            </Txt>
          </View>
          <Pressable onPress={() => setPinOpen(true)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 }}>
            <Icon name="map-marker-outline" size={18} color={C.marigoldTint} />
            <Txt v="label" style={{ color: C.onNight }}>
              {pin ? `Deliver to ${pin}` : 'Set your delivery PIN code'}
            </Txt>
            <Icon name="chevron-down" size={18} color={C.onNightSoft} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/search')}
            accessibilityRole="search"
            accessibilityLabel="Search products"
            style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, height: 50, borderRadius: R.md, backgroundColor: C.card, paddingHorizontal: S.md }}>
            <Icon name="magnify" color={C.inkSoft} />
            <Txt v="body" style={{ color: C.inkMute }}>
              Search oils, churna, teas, herbs
            </Txt>
          </Pressable>
        </View>
        <LotusBorder color={C.zari} cut={C.night} height={16} />
        <View style={{ height: 4 }} />
      </View>

      <FlatList
        data={OFFERS}
        horizontal
        snapToInterval={offerW + S.sm}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.sm, paddingTop: S.lg }}
        keyExtractor={(o) => o.title}
        onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / (offerW + S.sm)))}
        renderItem={({ item }) => {
          const d = DYES[item.dye];
          return (
            <Pressable onPress={() => router.push(item.to as '/search')} accessibilityRole="link" style={{ width: offerW, height: 176, borderRadius: R.lg, backgroundColor: d.tint, overflow: 'hidden', flexDirection: 'row' }}>
              <PondField color={d.ink} gap={48} />
              <View style={{ flex: 1.25, padding: S.lg, justifyContent: 'space-between', backgroundColor: d.tint }}>
                <View style={{ gap: 4 }}>
                  <Txt v="title" style={{ color: d.deep, fontSize: 20 }}>
                    {item.title}
                  </Txt>
                  <Txt v="bodySm" style={{ color: C.ink }}>
                    {item.body}
                  </Txt>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Txt v="label" style={{ color: d.deep }}>
                    {item.cta}
                  </Txt>
                  <Icon name="arrow-right" size={18} color={d.deep} />
                </View>
              </View>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 6 }}>
                {item.packs.map(([f, dy], k) => (
                  <View key={k} style={{ marginHorizontal: -8 }}>
                    <Packshot form={f} dye={dy} size={k === 0 ? 88 : 70} />
                  </View>
                ))}
              </View>
            </Pressable>
          );
        }}
      />
      <View style={{ flexDirection: 'row', gap: 6, alignSelf: 'center', marginTop: S.md }}>
        {OFFERS.map((_, k) => (
          <View key={k} style={{ height: 6, width: k === slide ? 20 : 6, borderRadius: 3, backgroundColor: k === slide ? C.rani : C.line }} />
        ))}
      </View>

      <SectionTitle title="Shop by range" action="See all" onAction={() => router.push('/categories')} />
      {cats.isLoading ? (
        <Loading />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md }}>
          {cats.data
            ?.filter((c) => c.featured)
            .map((c) => {
              const d = DYES[c.dye];
              return (
                <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} accessibilityRole="link" style={{ width: 84, gap: 6 }}>
                  <View style={{ width: 84, height: 84, borderRadius: R.lg, backgroundColor: d.tint, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                    <PondField color={d.ink} gap={36} />
                    <Packshot form={c.form} dye={c.dye} size={58} />
                  </View>
                  <Txt v="labelSm" numberOfLines={2} style={{ color: C.ink, textAlign: 'center' }}>
                    {c.name}
                  </Txt>
                </Pressable>
              );
            })}
        </ScrollView>
      )}

      <Rail title="Bestsellers" data={best.data} loading={best.isLoading} cardW={cardW} />

      <View style={{ marginTop: S.xl, backgroundColor: C.night }}>
        <LotusBorder color={C.zari} cut={C.night} height={14} />
        <View style={{ padding: S.lg, gap: S.md }}>
          <View>
            <Txt v="headline" style={{ color: C.onNight }}>
              A daily ritual
            </Txt>
            <Txt v="bodySm" style={{ color: C.onNightSoft }}>
              One product for each part of the day, from our team’s picks.
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
            {RITUAL.map(([when, id]) => {
              const p = productById(id);
              if (!p) return null;
              return (
                <Pressable
                  key={id}
                  onPress={() => router.push(`/product/${id}`)}
                  accessibilityRole="link"
                  style={{ width: (width - S.lg * 2 - S.sm) / 2, flexDirection: 'row', alignItems: 'center', gap: S.sm, backgroundColor: C.card, borderRadius: R.md, padding: S.sm }}>
                  <View style={{ backgroundColor: PACK_GROUND, borderRadius: R.sm }}>
                    <Packshot form={p.form} dye={categoryById(p.categoryId)?.dye ?? 'leaf'} size={44} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt v="labelSm" style={{ color: C.marigoldInk }}>
                      {when}
                    </Txt>
                    <Txt v="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>
                      {p.name}
                    </Txt>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
        <LotusBorder color={C.zari} cut={C.night} height={14} />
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
        <LotusBorder color={C.line} cut={C.ground} height={14} />
        <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute }}>
          Demo catalogue: products, prices and ratings are sample data, not real medicines. Nothing here is medical advice.
        </Txt>
      </View>
      <PinSheet visible={pinOpen} onClose={() => setPinOpen(false)} />
    </ScrollView>
  );
}

function Rail({ title, data, loading, cardW }: { title: string; data?: Product[]; loading?: boolean; cardW: number }) {
  return (
    <>
      <SectionTitle title={title} />
      {loading ? (
        <Loading />
      ) : (
        <FlatList
          data={data}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.sm }}
          renderItem={({ item }) => <ProductCard product={item} width={cardW} />}
        />
      )}
    </>
  );
}
