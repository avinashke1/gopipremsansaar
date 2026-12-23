// The delivery so far: the matki travels along the road, swaying while it is still on the way.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { C } from '@/theme';

import { Matki } from './Motif';
import { Icon } from './ui';

const SIZE = 58;

export function MatkiProgress({ progress }: { progress: number }) {
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(0, width - SIZE);
  const x = useSharedValue(0);
  const sway = useSharedValue(0);
  const moving = !reduce && progress < 1;

  useEffect(() => {
    x.set(reduce ? progress * run : withTiming(progress * run, { duration: 1200, easing: Easing.inOut(Easing.cubic) }));
  }, [progress, reduce, run, x]);
  useEffect(() => {
    if (moving) sway.set(withRepeat(withSequence(withTiming(1, { duration: 600 }), withTiming(-1, { duration: 600 })), -1, true));
    else sway.set(0);
    return () => cancelAnimation(sway);
  }, [moving, sway]);

  const carried = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { rotate: `${sway.value * 7}deg` }, { translateY: -Math.abs(sway.value) * 3 }] }));
  // Follows the matki, and is full when it arrives.
  const done = useAnimatedStyle(() => ({ width: run ? (x.value / run) * width : 0 }));

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessible accessibilityRole="progressbar" accessibilityLabel="Delivery progress" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }} style={{ height: SIZE + 14 }}>
      <Animated.View style={[{ width: SIZE, alignItems: 'center' }, carried]}>
        <Matki size={SIZE} />
      </Animated.View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line, marginTop: 6 }}>
        <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: C.primary }, done]} />
      </View>
      <View style={{ position: 'absolute', right: 0, top: 10 }}>
        {progress < 1 && <Icon name="home-heart" size={26} color={C.primary} />}
      </View>
    </View>
  );
}
