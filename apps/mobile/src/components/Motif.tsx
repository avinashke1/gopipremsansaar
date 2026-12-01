// Tulsi, the one herb drawn in the app: brand mark, empty states, order steps and every animation.
import { useEffect, type ReactNode } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { C } from '@/theme';

export type MotifKind = 'sprig' | 'leaf' | 'seed';

// Ovate tulsi leaf, base at (0,0), tip pointing up.
const LEAF = 'M0 0 C-4.2 -3 -5 -10.5 0 -16.5 C5 -10.5 4.2 -3 0 0 Z';
// [x, y, rotation, scale, tip]: lower pair, middle pair, young top pair in kesar.
const SPRIG: [number, number, number, number, boolean][] = [
  [20, 31, -58, 0.95, false],
  [20, 31, 58, 0.95, false],
  [20, 22, -42, 0.75, false],
  [20, 22, 42, 0.75, false],
  [20, 13, -28, 0.5, true],
  [20, 13, 28, 0.5, true],
];

function Leaf({ x, y, r, s, color, vein }: { x: number; y: number; r: number; s: number; color: string; vein?: string }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <Path d={LEAF} fill={color} />
      {vein && <Line x1={0} y1={-2} x2={0} y2={-12} stroke={vein} strokeWidth={0.9} strokeLinecap="round" />}
    </G>
  );
}

/** Tulsi in a 40x40 box, centred at (x, y), scaled by s. For use inside an <Svg>. */
export function MotifG({ kind, color = C.primary, tip = C.accent, vein, x = 20, y = 20, s = 1 }: { kind: MotifKind; color?: string; tip?: string; vein?: string; x?: number; y?: number; s?: number }) {
  return (
    <G transform={`translate(${x - 20 * s} ${y - 20 * s}) scale(${s})`}>
      {kind === 'sprig' && (
        <>
          <Path d="M20 38 Q19 25 20 9" stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          {SPRIG.map(([lx, ly, r, k, t]) => (
            <Leaf key={`${ly}${r}`} x={lx} y={ly} r={r} s={k} color={t ? tip : color} vein={vein} />
          ))}
        </>
      )}
      {kind === 'leaf' && <Leaf x={20} y={36} r={0} s={2} color={color} vein={vein} />}
      {kind === 'seed' && <Circle cx={20} cy={20} r={7} fill="none" stroke={color} strokeWidth={2.5} />}
    </G>
  );
}

export function Motif({ kind = 'sprig', color = C.primary, tip, vein, size = 40 }: { kind?: MotifKind; color?: string; tip?: string; vein?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <MotifG kind={kind} color={color} tip={tip} vein={vein} />
    </Svg>
  );
}

/** App mark: a tulsi sprig on a soft tulsi square. */
export function BrandMark({ size = 40, ground = C.primaryTint }: { size?: number; ground?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={0} y={0} width={40} height={40} rx={11} fill={ground} />
      <MotifG kind="sprig" y={20} s={0.82} />
    </Svg>
  );
}

/** Grows its child up from the ground, the way the sprig rises from soil. Instant under reduced motion. */
export function Grow({ children, height, delay = 0, duration = 700 }: { children: ReactNode; height: number; delay?: number; duration?: number }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.set(withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) })));
  }, [delay, duration, p, reduce]);
  const style = useAnimatedStyle(() => ({ height: height * p.value, opacity: Math.min(1, p.value * 3) }));
  return <Animated.View style={[{ overflow: 'hidden', justifyContent: 'flex-end' }, style]}>{children}</Animated.View>;
}
