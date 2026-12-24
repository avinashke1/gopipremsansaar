import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { Product } from '@/data/catalog';
import { photosOf } from '@/data/photos';
import { rupees } from '@/lib/pricing';
import { categoryById } from '@/services/api';
import { useApp } from '@/store/app';
import { lift, Pal, PALETTES, R, S, usePal } from '@/theme';

import { AddedPop } from './AddedPop';
import { Packshot } from './Packshot';
import { Icon, IconButton, Txt } from './ui';

const ease = Easing.out(Easing.exp);
const pill = { backgroundColor: '#FFFFFF', borderRadius: 999, ...lift } as const;

/** Add-to-cart: the + dips (a mor pankh pops on the picture); becomes a stepper once in the Matki. */
export function StampAdd({ product, size = 44 }: { product: Product; size?: number }) {
  const C = PALETTES[product.world];
  const qty = useApp((s) => s.cart[product.id] ?? 0);
  const add = useApp((s) => s.addToCart);
  const setQty = useApp((s) => s.setQty);
  const reduce = useReducedMotion();
  const press = useSharedValue(1);
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));

  if (product.stock <= 0) {
    return (
      <Txt v="labelSm" style={[pill, { color: C.inkMute, paddingHorizontal: S.sm, paddingVertical: 4 }]}>
        Out of stock
      </Txt>
    );
  }

  if (qty > 0)
    return (
      <Pal value={C}>
        <View style={[pill, { padding: 4 }]}>
          <QtyStepper value={qty} max={Math.min(10, product.stock)} onChange={(n) => setQty(product.id, n)} h={size - 10} />
        </View>
      </Pal>
    );

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!reduce) {
      press.set(withSequence(withTiming(0.86, { duration: 90 }), withTiming(1, { duration: 320, easing: ease })));
    }
    add(product.id);
  };

  return (
    <Animated.View style={btn}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to Matki`}
        onPress={onPress}
        hitSlop={4}
        android_ripple={{ color: C.rippleOnDark }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Icon name="plus" size={22} color={C.onAccent} />
      </Pressable>
    </Animated.View>
  );
}

/** − qty + with square keys: outlined minus, filled tulsi plus. */
export function QtyStepper({ value, onChange, min = 0, max = 10, h = 36 }: { value: number; onChange: (n: number) => void; min?: number; max?: number; h?: number }) {
  const C = usePal();
  const floor = value <= min;
  const remove = value === 1 && min === 0;
  const top = value >= max;
  const key = { width: h, height: h, borderRadius: h / 2, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
      <Pressable android_ripple={{ color: C.ripple }}
        accessibilityRole="button"
        accessibilityLabel={remove ? 'Remove' : 'Decrease quantity'}
        accessibilityState={{ disabled: floor }}
        disabled={floor}
        hitSlop={4}
        onPress={() => onChange(value - 1)}
        style={[key, { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, opacity: floor ? 0.4 : 1 }]}>
        <Icon name={remove ? 'trash-can-outline' : 'minus'} size={18} color={remove ? C.danger : C.inkSoft} />
      </Pressable>
      <Txt v="label" style={{ minWidth: 18, textAlign: 'center' }} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Txt>
      <Pressable android_ripple={{ color: C.ripple }}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        accessibilityState={{ disabled: top }}
        disabled={top}
        hitSlop={4}
        onPress={() => onChange(value + 1)}
        style={[key, { backgroundColor: top ? C.sunk : C.primary }]}>
        <Icon name="plus" size={18} color={top ? C.inkMute : C.onPrimary} />
      </Pressable>
    </View>
  );
}

export function WishHeart({ id, size = 22 }: { id: string; size?: number }) {
  const on = useApp((s) => s.wishlist.includes(id));
  const toggle = useApp((s) => s.toggleWish);
  const C = usePal();
  return <IconButton name={on ? 'heart' : 'heart-outline'} color={on ? C.danger : C.inkMute} size={size} label={on ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => toggle(id)} />;
}

const openProduct = (id: string) => router.push(`/product/${id}`);
const off = (p: Product) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

/** Price with the struck MRP above it. One paragraph with nested spans: sibling Texts clip on Android. */
function CardPrice({ product }: { product: Product }) {
  const C = PALETTES[product.world];
  return (
    <View style={{ flexShrink: 1 }}>
      {off(product) > 0 && (
        <Txt v="labelSm" numberOfLines={1} accessibilityLabel={`MRP ${rupees(product.mrp)}, ${off(product)}% off`}>
          <Txt v="labelSm" style={{ color: C.inkMute, textDecorationLine: 'line-through' }}>
            {rupees(product.mrp)}
          </Txt>
          <Txt v="labelSm" style={{ color: C.success }}>{`  ${off(product)}% off`}</Txt>
        </Txt>
      )}
      <Txt v="price">{rupees(product.price)}</Txt>
    </View>
  );
}

/** Art on its world's tint. Shared by cards, rows and thumbnails. */
export function ProductArt({ product, width, height, radius = R.lg }: { product: Product; width: number; height: number; radius?: number }) {
  const dye = categoryById(product.categoryId)?.dye ?? 'leaf';
  const photo = photosOf(product)?.[0];
  return (
    <View style={{ width, height, borderRadius: radius, backgroundColor: PALETTES[product.world].stage, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {photo ? <Image source={photo} style={{ width, height }} resizeMode="cover" /> : <Packshot form={product.form} dye={dye} size={Math.min(width * 0.8, height / 1.3)} />}
      <AddedPop id={product.id} size={Math.min(72, width * 0.7)} />
    </View>
  );
}

const surface = (line: string) => ({ backgroundColor: '#FFFFFF', borderRadius: R.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: line, ...lift }) as const;

/** Grid tile. Each card wears its own world's colours, so mixed lists stay correct. */
export function ProductCard({ product, width }: { product: Product; width: number }) {
  const C = PALETTES[product.world];
  const art = width - S.sm * 2;
  return (
    <Pal value={C}>
      <View style={[{ width, padding: S.sm, gap: S.sm }, surface(C.line)]}>
        <Pressable accessibilityRole="link" accessibilityLabel={`${product.name}, ${product.pack}`} onPress={() => openProduct(product.id)} style={({ pressed }) => ({ gap: S.sm, opacity: pressed ? 0.8 : 1 })}>
          <ProductArt product={product} width={art} height={art * 1.02} radius={R.md + 4} />
          <View style={{ paddingHorizontal: S.xs, gap: 2 }}>
            <Txt v="label" numberOfLines={2} style={{ minHeight: 36 }}>
              {product.name}
            </Txt>
            <Txt v="bodySm" numberOfLines={1} style={{ color: C.inkMute }}>
              {product.pack}
            </Txt>
          </View>
        </Pressable>
        {/* The price has the whole row to itself, so adding to the cart never squeezes or moves it. */}
        <View style={{ justifyContent: 'flex-end', minHeight: 44, paddingLeft: S.xs }}>
          <CardPrice product={product} />
        </View>
        {/* Add, or the quantity once added, sits on the foot of the picture. */}
        <View style={{ position: 'absolute', right: S.sm + S.xs, top: S.sm + art * 1.02 - 40 - S.xs }}>
          <StampAdd product={product} size={40} />
        </View>
        {/* A white disc keeps the heart visible on a photo. */}
        <View style={[{ position: 'absolute', top: S.xs, right: S.xs }, photosOf(product) && { backgroundColor: '#FFFFFFD9', borderRadius: R.pill }]}>
          <WishHeart id={product.id} size={20} />
        </View>
      </View>
    </Pal>
  );
}
