// A small matki of makhan hops up on the item that was just added to the cart. It sits on that item's picture.
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { useApp } from '@/store/app';

import { Matki } from './Motif';

export function AddedPop({ id, size }: { id: string; size: number }) {
  const qty = useApp((s) => s.cart[id] ?? 0);
  const reduce = useReducedMotion();
  const before = useRef(qty);
  const t = useSharedValue(0); // 0 and 1 are both invisible

  useEffect(() => {
    if (qty > before.current) {
      t.set(0);
      // Never skipped: with animations off it would jump to the invisible end and the shopper would see nothing.
      t.set(withTiming(1, { duration: 900, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never }));
    }
    before.current = qty;
  }, [qty, t]);

  // Grows in, rises a little, fades. Under reduced motion it only appears and fades.
  const style = useAnimatedStyle(() => {
    const v = t.value;
    return {
      opacity: Math.max(0, Math.min(1, v * 8, (1 - v) * 4)),
      transform: reduce ? [] : [{ translateY: -size * 0.3 * v }, { scale: Math.min(1, 0.4 + v * 3) }],
    };
  });

  return (
    <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, style]}>
      <Matki size={size} />
    </Animated.View>
  );
}
