// Sliding information cards, used by Sansaar and Ayurveda. Every slide states something the app really does; no invented offers or claims.
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { STORE } from '@/config/store';
import type { Form, Product } from '@/data/catalog';
import { rupees } from '@/lib/pricing';
import { onePerModel, PRODUCTS } from '@/data/catalog';
import { productById } from '@/services/api';
import { PALETTES, R, S, usePal, type Dye } from '@/theme';

import { Herbs } from './Herbs';
import { Packshot } from './Packshot';
import { ProductArt } from './ProductCard';
import { Icon, Txt } from './ui';

const C = PALETTES.care;
type Slide = { title: string; text: string; cta: string; to: Href; bg: string; fg: string; art: [Form, Dye] | null; product?: Product };
const FREE = `Free delivery above ${rupees(STORE.shipping.freeAbove)}`;

export const CARE_SLIDES: Slide[] = [
  { title: 'Ayurveda for every day', text: 'Churna, teas, oils and more, by range.', cta: 'Browse all ranges', to: '/categories', bg: C.primary, fg: C.onPrimary, art: null },
  { title: 'Herbal teas and kadha', text: 'Infusions for mornings and evenings.', cta: 'Shop teas', to: '/category/teas', bg: C.accent, fg: C.onAccent, art: ['box', 'gold'] },
  { title: 'Oils for hair and massage', text: 'Traditional oils, for external use.', cta: 'Shop oils', to: '/category/oils', bg: C.stage, fg: C.primaryDeep, art: ['bottle', 'bark'] },
  { title: FREE, text: 'Set your PIN code to see delivery charges.', cta: 'Start shopping', to: { pathname: '/search', params: { world: 'care' } }, bg: C.card, fg: C.primaryDeep, art: ['jar', 'leaf'] },
];

const J = PALETTES.jhula;
export const HOME_SLIDES: Slide[] = [
  { title: 'A jhula for your Laddu Gopal', text: 'Gold plated swings in arch, beam and round frames.', cta: 'See jhulas', to: '/jhula', bg: J.primary, fg: J.onPrimary, art: ['jhulaArch', 'gold'] },
  { title: 'Choose the right size', text: 'Match the swing to your Laddu Gopal’s size number. Each page shows the height it fits.', cta: 'Browse swings', to: '/category/jhula-beam', bg: J.stage, fg: J.primaryDeep, art: ['jhulaBeam', 'gold'] },
  { title: 'Ayurveda for every day', text: 'Teas, oils, churna and more.', cta: 'Visit Ayurveda', to: '/care', bg: C.primary, fg: C.onPrimary, art: null },
  { title: FREE, text: 'Across all three shops together.', cta: 'Start shopping', to: '/search', bg: C.card, fg: C.primaryDeep, art: ['jar', 'leaf'] },
];

// The Collection's highlights, hand-picked.
const TOP = ['gc-gopal-v3', 'gc-shringar-set', 'gc-kanthi-v1', 'gc-winter-gota-v3', 'gc-winter-wool-v3'];
const B = PALETTES.collection;
/** The hand-picked ones still on sale, topped up with the most popular. */
export function topSlides(): Slide[] {
  const picked = TOP.flatMap((id) => productById(id) ?? []);
  const rest = onePerModel(PRODUCTS.filter((p) => p.world === 'collection' && !picked.includes(p))).sort((a, b) => b.popularity - a.popularity);
  return [...picked, ...rest].slice(0, TOP.length).map((p) => ({ title: p.name, text: `${p.pack} · ${rupees(p.price)}`, cta: 'View', to: `/product/${p.id}` as Href, bg: B.stage, fg: B.primaryDeep, art: null, product: p }));
}

export function Carousel({ slides }: { slides: Slide[] }) {
  const pal = usePal();
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  const list = useRef<FlatList>(null);
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const w = width - S.lg * 2;
  const step = w + S.md;

  // Advances on its own until the shopper swipes it.
  useEffect(() => {
    if (reduce || touched || !slides.length) return;
    const t = setTimeout(() => {
      const next = (at + 1) % slides.length;
      list.current?.scrollToOffset({ offset: next * step, animated: true });
      setAt(next);
    }, 4500);
    return () => clearTimeout(t);
  }, [at, reduce, slides.length, step, touched]);

  return (
    <View style={{ gap: S.sm }}>
      <FlatList
        ref={list}
        horizontal
        data={slides}
        keyExtractor={(s) => s.title}
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md }}
        onScrollBeginDrag={() => setTouched(true)}
        onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / step))}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(item.to)} accessibilityRole="link" accessibilityLabel={`${item.title}. ${item.text} ${item.cta}`} style={{ width: w, minHeight: 168, borderRadius: R.xl, backgroundColor: item.bg, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, paddingRight: S.sm, overflow: 'hidden' }}>
            <View style={{ flex: 1, gap: S.md, paddingVertical: S.lg }}>
              <Txt v="headline" style={{ color: item.fg }}>
                {item.title}
              </Txt>
              <Txt v="bodySm" style={{ color: item.fg }}>
                {item.text}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Txt v="label" style={{ color: item.fg }}>
                  {item.cta}
                </Txt>
                <Icon name="arrow-right" size={18} color={item.fg} />
              </View>
            </View>
            <View style={{ width: 128, alignItems: 'center' }}>
              {item.product ? <ProductArt product={item.product} width={120} height={136} /> : item.art ? <Packshot form={item.art[0]} dye={item.art[1]} size={104} /> : <Herbs width={118} sway leaf="#BFE6A8" tip="#F4D57A" />}
            </View>
          </Pressable>
        )}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityLabel={`Slide ${at + 1} of ${slides.length}`}>
        {slides.map((s, i) => (
          <View key={s.title} style={{ width: i === at ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === at ? pal.primary : pal.line }} />
        ))}
      </View>
    </View>
  );
}
