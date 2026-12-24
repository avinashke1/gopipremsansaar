// Tulsi (Care's herb) for empty states and order steps, the swing icon, and the Sansaar brand mark.
import { useEffect, type ComponentType, type ReactNode } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { brandShapes, MATKI_SHAPES, PANKH_SHAPES, type Shape } from '@/lib/logo';
import { useApp } from '@/store/app';
import { C, CLAY } from '@/theme';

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

function SwingStrokes({ color }: { color: string }) {
  return (
    <>
      <Path d="M9 33V13q5 1 7-2q2-1 4-5q2 4 4 5q2 3 7 2v20" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M16 13v12M24 13v12" stroke={color} strokeWidth={1.6} />
      <Rect x={13} y={24} width={14} height={4} rx={2} fill={color} />
    </>
  );
}

/** The swing alone, as an icon (no icon font has one). */
export function SwingIcon({ size = 22, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="6 5 28 30">
      <SwingStrokes color={color} />
    </Svg>
  );
}

const TAGS: Record<Shape[0], ComponentType<any>> = { g: G, path: Path, rect: Rect, circle: Circle, ellipse: Ellipse };
const draw = (shapes: Shape[]): ReactNode =>
  shapes.map(([tag, props, children], i) => {
    const Tag = TAGS[tag];
    return (
      <Tag key={i} {...props}>
        {children && draw(children)}
      </Tag>
    );
  });

/** App mark: the gopi's matki with a bansuri, mor pankh and Shree Radha charan. */
export function BrandMark({ size = 40, ground = C.primaryDeep }: { size?: number; ground?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {draw(brandShapes(ground))}
    </Svg>
  );
}

/** The cart: a clay matki, heaped with makhan when something is in it and open and dark when empty. */
export function MatkiIcon({ size = 22 }: { size?: number }) {
  const full = useApp((s) => Object.keys(s.cart).length > 0);
  // The pale edge keeps the pot visible on the dark clay dock pill.
  const edge = { stroke: '#F2D3B5', strokeWidth: 3, strokeLinejoin: 'round' } as const;
  return (
    <Svg width={size} height={size} viewBox="16 18 68 74">
      <Path d="M36 46h28C76 52 82 62 79 73C76 85 63 89 50 89C37 89 24 85 21 73C18 62 24 52 36 46Z" fill={CLAY} {...edge} />
      <Path d="M30 68q20 7 40 0" stroke="#F2D3B5" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <Rect x={27} y={39} width={46} height={10} rx={5} fill={CLAY} {...edge} />
      {full ? (
        <Path d="M31 40C27 31 36 28 41 30C41 21 53 19 58 26C65 23 72 29 68 34C74 34 74 39 69 40Z" fill="#FFF6DC" stroke="#C99A2E" strokeWidth={3} strokeLinejoin="round" />
      ) : (
        <Ellipse cx={50} cy={43.5} rx={17} ry={2.8} fill="#3B2012" />
      )}
    </Svg>
  );
}

/** The logo's matki full of makhan, for the delivery progress. */
export function Matki({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="10 20 80 80">
      {draw(MATKI_SHAPES)}
    </Svg>
  );
}

/** A lifelike mor pankh; `size` is its height. */
export function MorPankh({ size = 48 }: { size?: number }) {
  return (
    <Svg width={(size * 100) / 170} height={size} viewBox="0 0 100 170">
      {draw(PANKH_SHAPES)}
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
