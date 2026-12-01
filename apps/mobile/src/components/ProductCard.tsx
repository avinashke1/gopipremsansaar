import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming, Easing } from 'react-native-reanimated';

import type { Product } from '@/data/catalog';
import { categoryById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, DYES, R, S } from '@/theme';

import { Motif } from './Motif';
import { Packshot } from './Packshot';
import { Icon, IconButton, Price, Txt } from './ui';

const ease = Easing.out(Easing.exp);

/** Add-to-cart: the button dips and a tulsi sprig rises out of it. */
export function StampAdd({ product, label = 'Add', wide }: { product: Product; label?: string; wide?: boolean }) {
  const qty = useApp((s) => s.cart[product.id] ?? 0);
  const add = useApp((s) => s.addToCart);
  const setQty = useApp((s) => s.setQty);
  const reduce = useReducedMotion();
  const press = useSharedValue(1);
  const ink = useSharedValue(0);
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const stamp = useAnimatedStyle(() => ({ opacity: Math.min(1, ink.value * 2.5), transform: [{ translateY: -14 * ink.value }, { rotate: `${-8 + 8 * ink.value}deg` }, { scale: 0.4 + ink.value * 0.8 }] }));

  if (product.stock <= 0) {
    return (
      <View style={{ minHeight: 40, borderRadius: R.md, backgroundColor: C.sunk, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.md, alignSelf: wide ? 'stretch' : 'auto' }}>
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
    // Let the sprig rise before the button becomes a stepper.
    setTimeout(() => add(product.id), reduce ? 0 : 240);
  };

  return (
    <Animated.View style={[btn, wide && { alignSelf: 'stretch' }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to cart`}
        onPress={onPress}
        android_ripple={{ color: C.ripple }}
        style={{ minHeight: 40, borderRadius: R.md, backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: S.md, overflow: 'hidden' }}>
        <Icon name="plus" size={18} color={C.onPrimary} />
        <Txt v="label" style={{ color: C.onPrimary }}>
          {label}
        </Txt>
      </Pressable>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', alignSelf: 'center', top: -26 }, stamp]}>
        <Motif size={40} />
      </Animated.View>
    </Animated.View>
  );
}

export function QtyStepper({ value, onChange, min = 0, max = 10, stretch, h = 40 }: { value: number; onChange: (n: number) => void; min?: number; max?: number; stretch?: boolean; h?: number }) {
  const floor = value <= min;
  const remove = value === 1 && min === 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: stretch ? 'stretch' : 'flex-start', height: h, borderRadius: R.md, backgroundColor: C.primaryTint }}>
      <Pressable accessibilityRole="button" accessibilityLabel={remove ? 'Remove' : 'Decrease quantity'} accessibilityState={{ disabled: floor }} disabled={floor} onPress={() => onChange(value - 1)} style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center', opacity: floor ? 0.35 : 1 }}>
        <Icon name={remove ? 'trash-can-outline' : 'minus'} size={18} color={C.primaryDeep} />
      </Pressable>
      <Txt v="label" style={{ minWidth: 22, textAlign: 'center', color: C.primaryDeep, fontVariant: ['tabular-nums'] }} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        accessibilityState={{ disabled: value >= max }}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center', opacity: value >= max ? 0.35 : 1 }}>
        <Icon name="plus" size={18} color={C.primaryDeep} />
      </Pressable>
    </View>
  );
}

export function WishHeart({ id, size = 22 }: { id: string; size?: number }) {
  const on = useApp((s) => s.wishlist.includes(id));
  const toggle = useApp((s) => s.toggleWish);
  return <IconButton name={on ? 'heart' : 'heart-outline'} color={on ? C.danger : C.inkSoft} size={size} label={on ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => toggle(id)} />;
}

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const cat = categoryById(product.categoryId);
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  return (
    <View style={{ width }}>
      <Pressable accessibilityRole="link" accessibilityLabel={product.name} onPress={() => router.push(`/product/${product.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <View style={{ height: width * 0.92, borderRadius: R.lg, backgroundColor: DYES[cat?.dye ?? 'leaf'].tint, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <Packshot form={product.form} dye={cat?.dye ?? 'leaf'} size={width * 0.62} />
          {off > 0 && (
            <View style={{ position: 'absolute', top: S.sm, left: S.sm, backgroundColor: C.accentTint, borderRadius: R.pill }}>
              <Txt v="labelSm" numberOfLines={1} style={{ color: C.accentInk, paddingHorizontal: 8, paddingVertical: 1 }}>
                {off}% off
              </Txt>
            </View>
          )}
        </View>
        <View style={{ paddingTop: S.sm, paddingBottom: S.sm, gap: 2 }}>
          <Txt v="label" numberOfLines={2} style={{ minHeight: 36 }}>
            {product.name}
          </Txt>
          <Txt v="bodySm" numberOfLines={1}>
            {product.pack}
            {product.stock > 0 && product.stock <= 3 ? ' · Only a few left' : ''}
          </Txt>
          <View style={{ marginTop: 2 }}>
            <Price price={product.price} mrp={product.mrp} pct={false} />
          </View>
        </View>
      </Pressable>
      <StampAdd product={product} wide />
      <View style={{ position: 'absolute', top: 0, right: 0 }}>
        <WishHeart id={product.id} />
      </View>
    </View>
  );
}
