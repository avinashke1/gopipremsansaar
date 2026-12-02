import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { Product } from '@/data/catalog';
import { rupees } from '@/lib/pricing';
import { categoryById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, DYES, lift, R, S } from '@/theme';

import { Motif } from './Motif';
import { Packshot } from './Packshot';
import { Icon, IconButton, Txt } from './ui';

const ease = Easing.out(Easing.exp);

/** Add-to-cart: a rounded-square + that dips while a tulsi sprig rises out of it; becomes a stepper once in the cart. */
export function StampAdd({ product, size = 40 }: { product: Product; size?: number }) {
  const qty = useApp((s) => s.cart[product.id] ?? 0);
  const add = useApp((s) => s.addToCart);
  const setQty = useApp((s) => s.setQty);
  const reduce = useReducedMotion();
  const press = useSharedValue(1);
  const ink = useSharedValue(0);
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const sprig = useAnimatedStyle(() => ({ opacity: Math.min(1, ink.value * 2.5), transform: [{ translateY: -16 * ink.value }, { rotate: `${-8 + 8 * ink.value}deg` }, { scale: 0.4 + ink.value * 0.8 }] }));

  if (product.stock <= 0) {
    return (
      <Txt v="labelSm" style={{ color: C.inkMute }}>
        Out of stock
      </Txt>
    );
  }

  if (qty > 0) return <QtyStepper value={qty} max={Math.min(10, product.stock)} onChange={(n) => setQty(product.id, n)} h={size - 8} />;

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!reduce) {
      press.set(withSequence(withTiming(0.86, { duration: 90 }), withTiming(1, { duration: 320, easing: ease })));
      ink.set(withSequence(withTiming(1, { duration: 380, easing: ease }), withTiming(0, { duration: 260 })));
    }
    // Let the sprig rise before the button becomes a stepper.
    setTimeout(() => add(product.id), reduce ? 0 : 240);
  };

  return (
    <Animated.View style={btn}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to cart`}
        onPress={onPress}
        hitSlop={4}
        android_ripple={{ color: C.rippleOnDark }}
        style={{ width: size, height: size, borderRadius: R.md, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Icon name="plus" size={22} color={C.onPrimary} />
      </Pressable>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', alignSelf: 'center', top: -30 }, sprig]}>
        <Motif size={36} />
      </Animated.View>
    </Animated.View>
  );
}

/** − qty + with square keys: outlined minus, filled tulsi plus. */
export function QtyStepper({ value, onChange, min = 0, max = 10, h = 36 }: { value: number; onChange: (n: number) => void; min?: number; max?: number; h?: number }) {
  const floor = value <= min;
  const remove = value === 1 && min === 0;
  const top = value >= max;
  const key = { width: h, height: h, borderRadius: R.md - 2, alignItems: 'center', justifyContent: 'center' } as const;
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
      <Txt v="label" style={{ minWidth: 18, textAlign: 'center', fontVariant: ['tabular-nums'] }} accessibilityLabel={`Quantity ${value}`}>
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
  return <IconButton name={on ? 'heart' : 'heart-outline'} color={on ? C.danger : C.inkMute} size={size} label={on ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => toggle(id)} />;
}

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const dye = categoryById(product.categoryId)?.dye ?? 'leaf';
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const art = width - S.md * 2;
  return (
    <View style={[{ width, backgroundColor: C.card, borderRadius: R.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, padding: S.md, gap: S.sm }, lift]}>
      <Pressable accessibilityRole="link" accessibilityLabel={product.name} onPress={() => router.push(`/product/${product.id}`)} style={({ pressed }) => ({ gap: 2, opacity: pressed ? 0.8 : 1 })}>
        <View style={{ height: art * 0.82, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ position: 'absolute', bottom: 0, width: art * 0.78, height: art * 0.78, borderRadius: art, backgroundColor: DYES[dye].tint }} />
          <Packshot form={product.form} dye={dye} size={art * 0.6} />
        </View>
        <Txt v="label" numberOfLines={2} style={{ minHeight: 36, marginTop: S.xs }}>
          {product.name}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Txt v="bodySm" numberOfLines={1} style={{ color: C.inkMute, flexShrink: 1 }}>
            {product.pack}
          </Txt>
          <Icon name="star" size={13} color={C.accent} />
          <Txt v="labelSm" style={{ color: C.inkSoft }}>
            {product.rating.toFixed(1)}
          </Txt>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', minHeight: 40 }}>
        <View style={{ flexShrink: 1 }}>
          {off > 0 && (
            // One paragraph with nested spans: sibling Texts in a row clip their last word on Android.
            <Txt v="labelSm" numberOfLines={1} accessibilityLabel={`MRP ${rupees(product.mrp)}, ${off}% off`}>
              <Txt v="labelSm" style={{ color: C.inkMute, textDecorationLine: 'line-through' }}>
                {rupees(product.mrp)}
              </Txt>
              <Txt v="labelSm" style={{ color: C.success }}>{`  ${off}% off`}</Txt>
            </Txt>
          )}
          <Txt v="priceMd" style={{ fontSize: 18, lineHeight: 22 }}>
            {rupees(product.price)}
          </Txt>
        </View>
        <StampAdd product={product} />
      </View>
      <View style={{ position: 'absolute', top: 2, right: 2 }}>
        <WishHeart id={product.id} size={20} />
      </View>
    </View>
  );
}
