// A small mor pankh hops up on the item that was just added to the cart. It sits on that item's picture.
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { useApp } from '@/store/app';

import { MorPankh } from './Motif';

export function AddedPop({ id, size }: { id: string; size: number }) {
  const qty = useApp((s) => s.cart[id] ?? 0);
  const reduce = useReducedMotion();
  const before = useRef(qty);
  const t = useSharedValue(0); // 0 and 1 are both invisible

  useEffect(() => {
    if (qty > before.current) {
      t.set(0);
      // Never skipped: with animations off it would jump to the invisible end and the shopper would see nothing.
      t.set(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never }));
    }
    before.current = qty;
  }, [qty, t]);

  // Tilted like a feather tucked in; grows in, drifts up with a slight rock, fades. Under reduced motion it keeps still.
  const style = useAnimatedStyle(() => {
    const v = t.value;
    return {
      opacity: Math.max(0, Math.min(1, v * 8, (1 - v) * 4)),
      transform: reduce ? [{ rotate: '28deg' }] : [{ translateY: -size * 0.3 * v }, { rotate: `${28 + Math.sin(v * 7) * 8}deg` }, { scale: Math.min(1, 0.4 + v * 3) }],
    };
  });

  return (
    <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, style]}>
      <MorPankh size={size * 0.75} />
    </Animated.View>
  );
}
