import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming, Easing } from 'react-native-reanimated';

import type { Product } from '@/data/catalog';
import { categoryById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, R, S, shadow } from '@/theme';

import { Motif } from './Motif';
import { Packshot } from './Packshot';
import { Icon, IconButton, Price, Txt } from './ui';

const ease = Easing.out(Easing.exp);
export const PACK_GROUND = '#E9F2EC'; // pond green, one ground for every packshot

/** Add-to-cart: the button dips and a lotus blooms open above it. */
export function StampAdd({ product, label = 'Add', wide }: { product: Product; label?: string; wide?: boolean }) {
  const qty = useApp((s) => s.cart[product.id] ?? 0);
  const add = useApp((s) => s.addToCart);
  const setQty = useApp((s) => s.setQty);
  const reduce = useReducedMotion();
  const press = useSharedValue(1);
  const ink = useSharedValue(0);
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const stamp = useAnimatedStyle(() => ({ opacity: Math.min(1, ink.value * 2.5), transform: [{ translateY: -10 * ink.value }, { scale: 0.35 + ink.value * 0.95 }] }));

  if (product.stock <= 0) {
    return (
      <View style={{ minHeight: 40, borderRadius: R.pill, backgroundColor: C.sunk, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.md, alignSelf: wide ? 'stretch' : 'auto' }}>
        <Txt v="labelSm" style={{ color: C.inkMute }}>
          Out of stock
        </Txt>
      </View>
    );
  }

  if (qty > 0) return <QtyStepper value={qty} max={Math.min(10, product.stock)} onChange={(n) => setQty(product.id, n)} stretch={wide} />;

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!reduce) {
      press.set(withSequence(withTiming(0.88, { duration: 90 }), withTiming(1, { duration: 320, easing: ease })));
      ink.set(withSequence(withTiming(1, { duration: 380, easing: ease }), withTiming(0, { duration: 260 })));
    }
    // Let the bloom open before the button becomes a stepper.
    setTimeout(() => add(product.id), reduce ? 0 : 240);
  };

  return (
    <Animated.View style={[btn, wide && { alignSelf: 'stretch' }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to cart`}
        onPress={onPress}
        style={{ minHeight: 40, borderRadius: R.pill, backgroundColor: C.rani, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: S.md }}>
        <Icon name="plus" size={18} color={C.onRani} />
        <Txt v="label" style={{ color: C.onRani }}>
          {label}
        </Txt>
      </Pressable>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', alignSelf: 'center', top: -18 }, stamp]}>
        <Motif size={40} color={C.rani} cut={C.card} />
      </Animated.View>
    </Animated.View>
  );
}

export function QtyStepper({ value, onChange, max = 10, stretch, h = 40 }: { value: number; onChange: (n: number) => void; max?: number; stretch?: boolean; h?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: stretch ? 'stretch' : 'flex-start', height: h, borderRadius: R.pill, borderWidth: 1.5, borderColor: C.rani, backgroundColor: C.raniTint }}>
      <Pressable accessibilityRole="button" accessibilityLabel={value === 1 ? 'Remove' : 'Decrease quantity'} onPress={() => onChange(value - 1)} style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={value === 1 ? 'trash-can-outline' : 'minus'} size={18} color={C.rani} />
      </Pressable>
      <Txt v="label" style={{ minWidth: 22, textAlign: 'center', color: C.rani, fontVariant: ['tabular-nums'] }} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        accessibilityState={{ disabled: value >= max }}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center', opacity: value >= max ? 0.35 : 1 }}>
        <Icon name="plus" size={18} color={C.rani} />
      </Pressable>
    </View>
  );
}

export function WishHeart({ id, size = 22 }: { id: string; size?: number }) {
  const on = useApp((s) => s.wishlist.includes(id));
  const toggle = useApp((s) => s.toggleWish);
  return <IconButton name={on ? 'heart' : 'heart-outline'} color={on ? C.rani : C.inkSoft} size={size} label={on ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => toggle(id)} />;
}

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const cat = categoryById(product.categoryId);
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  return (
    <View style={[{ width, backgroundColor: C.card, borderRadius: R.lg, overflow: 'hidden' }, shadow]}>
      <Pressable accessibilityRole="link" accessibilityLabel={product.name} onPress={() => router.push(`/product/${product.id}`)}>
        <View style={{ height: width * 0.92, backgroundColor: PACK_GROUND, alignItems: 'center', justifyContent: 'flex-end' }}>
          <Packshot form={product.form} dye={cat?.dye ?? 'leaf'} size={width * 0.62} />
          {off > 0 && (
            <View style={{ position: 'absolute', top: S.sm, left: S.sm, backgroundColor: C.marigold, borderRadius: R.pill }}>
              <Txt v="labelSm" numberOfLines={1} style={{ color: C.ink, paddingHorizontal: 8, paddingVertical: 1 }}>
                {off}% off
              </Txt>
            </View>
          )}
        </View>
        <View style={{ padding: S.md, paddingBottom: S.sm, gap: 2 }}>
          <Txt v="label" numberOfLines={2} style={{ minHeight: 36 }}>
            {product.name}
          </Txt>
          <Txt v="bodySm" numberOfLines={1}>
            {product.pack}
            {product.stock > 0 && product.stock <= 3 ? ' · Only a few left' : ''}
          </Txt>
          <View style={{ marginTop: 4 }}>
            <Price price={product.price} mrp={product.mrp} pct={false} />
          </View>
        </View>
      </Pressable>
      <View style={{ paddingHorizontal: S.md, paddingBottom: S.md }}>
        <StampAdd product={product} wide />
      </View>
      <View style={{ position: 'absolute', top: 0, right: 0 }}>
        <WishHeart id={product.id} />
      </View>
    </View>
  );
}
