// Care's living art, the counterpart of the swing: tulsi moving in a brass kalash.
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { GopiHead } from './Jhula';
import { MotifG } from './Motif';

/** 0 -> 1 -> 0 for ever; rests at 0.5 when motion is off. */
function usePulse(moving: boolean, ms: number, delay = 0) {
  const v = useSharedValue(0.5);
  useEffect(() => {
    if (!moving) return v.set(0.5);
    v.set(withDelay(delay, withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [delay, moving, ms, v]);
  return v;
}

function Sprig({ width, height, scale, lean, ms, moving, leaf, tip }: { width: number; height: number; scale: number; lean: number; ms: number; moving: boolean; leaf: string; tip: string }) {
  const v = usePulse(moving, ms);
  const sway = useAnimatedStyle(() => ({ transform: [{ rotate: `${lean + (v.value - 0.5) * 12}deg` }] }));
  const w = width * scale;
  const h = height * scale;
  return (
    <Animated.View style={[{ position: 'absolute', width: w, height: h, left: (width - w) / 2, bottom: 0, transformOrigin: 'bottom' }, sway]}>
      <Svg width={w} height={h} viewBox="4 0 32 39">
        <MotifG kind="sprig" color={leaf} tip={tip} />
      </Svg>
    </Animated.View>
  );
}

// A smiling gopi watering the tulsi from a lota. Drawn in a 130 x 180 box, feet at the bottom, pouring to the right.
function Gardener({ width, moving }: { width: number; moving: boolean }) {
  const skin = '#F1C096';
  const pour = usePulse(moving, 700);
  const water = useAnimatedStyle(() => ({ opacity: 0.55 + pour.value * 0.45, transform: [{ translateY: pour.value * width * 0.03 }] }));
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: (pour.value - 0.5) * width * 0.02 }] }));
  const layer = { width, height: (width * 186) / 130, viewBox: '0 -6 130 186' };
  return (
    <Animated.View style={lean}>
      <Svg {...layer}>
        <Ellipse cx={38} cy={176} rx={32} ry={4} fill="#000" opacity={0.14} />
        {/* odhni behind, feet, ghagra, choli */}
        <Path d="M34 14q-32 4-28 52l-4 78q18-10 23-44l15-58z" fill="#F7C948" />
        <Ellipse cx={30} cy={173} rx={8} ry={3.5} fill={skin} />
        <Ellipse cx={53} cy={173} rx={8} ry={3.5} fill={skin} />
        <Path d="M27 90h25l20 80q-33 11-66 0z" fill="#6A3FA0" />
        <Path d="M8 162q33 11 62 0M36 96l-9 74M44 96l9 74" stroke="#F4D57A" strokeWidth={3} fill="none" />
        <Path d="M24 56q15-9 31 0l-3 35H27z" fill="#C2356B" />
        <Path d="M34 42h10v11q-5 5-10 0z" fill={skin} />
        {/* braid, then the head */}
        <Path d="M24 34q-10 22-3 46" stroke="#2A1A12" strokeWidth={8} strokeLinecap="round" strokeDasharray="9 2" fill="none" />
        <G transform="translate(39 46) scale(1.12) translate(-39 -46)">
          <G transform="translate(50 -92)">
            <GopiHead />
          </G>
        </G>
        <Path d="M29 54q10 10 21 0" stroke="#F4D57A" strokeWidth={2.5} fill="none" />
        {/* arms holding the tilted lota */}
        <Path d="M28 58l12 28 34-16M52 58l16 14 14-8" stroke={skin} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d="M28 58l4 9M52 58l6 5" stroke="#C2356B" strokeWidth={11} strokeLinecap="round" />
        <Path d="M64 68l4 9M78 61l5 7" stroke="#F4D57A" strokeWidth={3} />
        <Path d="M70 54q-4 18 8 24q14 4 18-10l2-8 5-1-11-10-3 5q-10-6-19 0z" fill="#D9A93A" stroke="#8F651A" strokeWidth={1.5} strokeLinejoin="round" />
        <Circle cx={75} cy={70} r={5} fill={skin} />
      </Svg>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0 }, water]}>
        <Svg {...layer}>
          <Path d="M102 62q18 6 20 40M100 64q10 8 11 34" stroke="#BFE6FF" strokeWidth={2.5} strokeDasharray="6 5" strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export function Herbs({ width, sway = false, gardener = false, leaf = '#2E8A52', tip = '#8CCB5E' }: { width: number; sway?: boolean; gardener?: boolean; leaf?: string; tip?: string }) {
  const reduce = useReducedMotion();
  const moving = sway && !reduce;
  const height = width * 1.15;
  const plant = height * 0.68;
  const drift = usePulse(moving, 2600, 300);
  const falling = useAnimatedStyle(() => ({ transform: [{ translateY: (drift.value - 0.5) * height * 0.18 }, { rotate: `${40 + drift.value * 50}deg` }] }));
  return (
    <View
      style={{ width, height, marginLeft: gardener ? width * 0.32 : 0 }}
      accessibilityRole="image"
      accessibilityLabel={`Illustration of tulsi in a brass pot${gardener ? ', watered by a smiling gopi' : ''}`}>
      <View style={{ position: 'absolute', top: 0, left: 0, width, height: plant }}>
        <Sprig width={width} height={plant} scale={0.72} lean={-26} ms={2100} moving={moving} leaf={leaf} tip={tip} />
        <Sprig width={width} height={plant} scale={0.78} lean={24} ms={2400} moving={moving} leaf={leaf} tip={tip} />
        <Sprig width={width} height={plant} scale={1} lean={0} ms={1800} moving={moving} leaf={leaf} tip={tip} />
      </View>
      <Svg width={width} height={height} viewBox="0 0 200 230">
        <Defs>
          <LinearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFF0B8" />
            <Stop offset="0.4" stopColor="#D9A93A" />
            <Stop offset="0.7" stopColor="#F4D57A" />
            <Stop offset="1" stopColor="#8F651A" />
          </LinearGradient>
        </Defs>
        <Ellipse cx={100} cy={222} rx={64} ry={6} fill="#000" opacity={0.12} />
        <Path d="M66 142q-34 18-30 44q6 30 64 32q58-2 64-32q4-26-30-44z" fill="url(#brass)" />
        <Rect x={60} y={132} width={80} height={14} rx={6} fill="url(#brass)" />
        <Path d="M46 178q54 16 108 0" stroke="#8F651A" strokeWidth={3} fill="none" />
        <Rect x={72} y={214} width={56} height={9} rx={4} fill="url(#brass)" />
      </Svg>
      <Animated.View style={[{ position: 'absolute', right: width * 0.06, top: height * 0.32 }, falling]}>
        <Svg width={width * 0.14} height={width * 0.14} viewBox="0 0 40 40">
          <MotifG kind="leaf" color={leaf} />
        </Svg>
      </Animated.View>
      {gardener && (
        <View style={{ position: 'absolute', left: -width * 0.32, bottom: 0 }}>
          <Gardener width={width * 0.65} moving={moving} />
        </View>
      )}
    </View>
  );
}
