// Vrindavan winter morning behind the Sansaar greeting: a weak sun, temple shikhars, drifting fog, falling petals and mor pankh.
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { MorPankh } from './Motif';

// Winter fog (kohra) banks: [top as a share of the sky, width as a share of the screen, height, drift ms, opacity]
const FOG: [number, number, number, number, number][] = [
  [0.28, 1.1, 70, 14000, 0.75],
  [0.55, 1.4, 90, 19000, 0.9],
  [0.74, 1.2, 80, 11000, 1],
];

// Drifts from one side to the other and back; it rests mid-way under reduced motion.
function Fog({ i, top, w, h, ms, opacity, screen, still }: { i: number; top: number; w: number; h: number; ms: number; opacity: number; screen: number; still: boolean }) {
  const p = useSharedValue(0.5);
  useEffect(() => {
    if (still) return p.set(0.5);
    p.set(i % 2);
    p.set(withRepeat(withTiming(1 - (i % 2), { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [i, ms, p, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -w / 2 + p.value * screen }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top, width: w, height: h }, style]}>
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id={`fog${i}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={opacity} />
            <Stop offset="0.6" stopColor="#FFFFFF" stopOpacity={opacity * 0.6} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={`url(#fog${i})`} />
      </Svg>
    </Animated.View>
  );
}

// [x as a share of width, delay ms, fall ms, size, colour]
const PETALS: [number, number, number, number, string][] = [
  [0.08, 0, 7000, 10, '#F2A93B'],
  [0.22, 2600, 8200, 7, '#E8859B'],
  [0.41, 1200, 9000, 8, '#F4C95D'],
  [0.63, 4200, 7600, 9, '#F2A93B'],
  [0.79, 800, 8600, 7, '#E8859B'],
  [0.93, 3300, 7200, 11, '#F4C95D'],
];

// [x as a share of width, delay ms, fall ms, height]
const PANKH: [number, number, number, number][] = [
  [0.15, 1500, 11000, 30],
  [0.54, 5200, 12500, 24],
  [0.71, 200, 10000, 28],
];

// A feather floats down, rocking from side to side; a petal (a colour) tumbles.
function Petal({ x, delay, ms, size, color, height }: { x: number; delay: number; ms: number; size: number; color?: string; height: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(delay, withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1)));
  }, [delay, ms, p]);
  const style = useAnimatedStyle(() => ({
    opacity: p.value === 0 ? 0 : Math.min(1, (1 - p.value) * 3),
    transform: [{ translateY: p.value * height }, { translateX: Math.sin(p.value * 9) * 14 }, { rotate: color ? `${p.value * 540}deg` : `${Math.cos(p.value * 9) * 35}deg` }],
  }));
  if (!color)
    return (
      <Animated.View style={[{ position: 'absolute', top: -size, left: x }, style]}>
        <MorPankh size={size} />
      </Animated.View>
    );
  return <Animated.View style={[{ position: 'absolute', top: -size, left: x, width: size, height: size * 1.4, borderTopLeftRadius: size, borderBottomRightRadius: size, backgroundColor: color }, style]} />;
}

export function Sky({ height }: { height: number }) {
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  const h = 120;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height, overflow: 'hidden' }]} importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#AEBFD6" />
            <Stop offset="0.6" stopColor="#D9DFE8" />
            <Stop offset="1" stopColor="#F5F8FC" />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#dawn)" />
        <Circle cx={width * 0.86} cy={height * 0.62} r={38} fill="#FFF8E6" opacity={0.45} />
        <Circle cx={width * 0.86} cy={height * 0.62} r={22} fill="#FFF4D2" />
      </Svg>
      {/* Skyline of shikhars and arches along the foot of the sky. */}
      <Svg style={{ position: 'absolute', bottom: 0 }} width={width} height={h} viewBox="0 0 360 120" preserveAspectRatio="none">
        <Path d="M0 120V92q14-4 18-24q4 20 18 24V74q10-6 13-22q3 16 13 22v24h22V88q16-2 20-18q4 16 20 18v32z" fill="#98ACC9" opacity={0.6} />
        <Path d="M222 120V88q16-2 20-18q4 16 20 18v10h20V72q12-6 16-30q4 24 16 30v22q14-4 18-24q4 20 18 24l10 2v26z" fill="#98ACC9" opacity={0.6} />
      </Svg>
      {FOG.map(([top, w, h, ms, opacity], i) => (
        <Fog key={ms} i={i} top={top * height} w={w * width} h={h} ms={ms} opacity={opacity} screen={width} still={reduce} />
      ))}
      {!reduce && PETALS.map(([x, delay, ms, size, color]) => <Petal key={x} x={x * width} delay={delay} ms={ms} size={size} color={color} height={height} />)}
      {!reduce && PANKH.map(([x, delay, ms, size]) => <Petal key={x} x={x * width} delay={delay} ms={ms} size={size} height={height} />)}
    </View>
  );
}
