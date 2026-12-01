// Pichwai lotus-pond motifs, painted flat with a fine vein line in the `cut` colour.
import { useId } from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Pattern, Rect } from 'react-native-svg';

import { C } from '@/theme';

export type MotifKind = 'lotus' | 'bud' | 'pad';

// Wide cupped petals on a crescent bowl, so it reads as a lotus (never a leaf) even at 10px.
const PETAL = 'M20 31 C12 25 13 13 20 7 C27 13 28 25 20 31 Z';
// [rotation about the petal base, scale, opacity]: back pair, middle pair, front.
const PETALS: [number, number, number][] = [
  [-56, 0.7, 0.6],
  [56, 0.7, 0.6],
  [-34, 0.86, 1],
  [34, 0.86, 1],
  [0, 1, 1],
];
const SEPAL_L = 'M20 23 C17 22.5 15 20 14.5 16.5 C17 18 19 20 20 23 Z';
const SEPAL_R = 'M20 23 C23 22.5 25 20 25.5 16.5 C23 18 21 20 20 23 Z';

/** Motif in a 40x40 box, centred at (x, y), scaled by s. For use inside an <Svg>. */
export function MotifG({ kind, color, cut = C.ground, x = 20, y = 20, s = 1 }: { kind: MotifKind; color: string; cut?: string; x?: number; y?: number; s?: number }) {
  return (
    <G transform={`translate(${x - 20 * s} ${y - 20 * s}) scale(${s})`}>
      {kind === 'lotus' && (
        <>
          {PETALS.map(([r, k, o]) => (
            <G key={r} transform={`rotate(${r} 20 31) translate(20 31) scale(${k}) translate(-20 -31)`} opacity={o}>
              <Path d={PETAL} fill={color} stroke={cut} strokeWidth={1.1} />
              <Line x1={20} y1={28} x2={20} y2={13} stroke={cut} strokeWidth={0.9} strokeLinecap="round" />
            </G>
          ))}
          <Path d="M10.5 28.5 Q20 38 29.5 28.5 Q20 33.5 10.5 28.5 Z" fill={color} />
        </>
      )}
      {kind === 'bud' && (
        <>
          <Path d="M20 38 C20 32 19 28 20 22" stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Path d="M20 23 C15 18 15.5 9 20 3 C24.5 9 25 18 20 23 Z" fill={color} />
          <Line x1={20} y1={20} x2={20} y2={8} stroke={cut} strokeWidth={0.9} strokeLinecap="round" />
          <Path d={SEPAL_L} fill={color} />
          <Path d={SEPAL_R} fill={color} />
        </>
      )}
      {kind === 'pad' && (
        <>
          <Circle cx={20} cy={20} r={15} fill={color} />
          <Path d="M20 20 L16.5 4.6 L23.5 4.6 Z" fill={cut} />
          {[60, 105, 150, 195, 240, 285, 330].map((a) => (
            <Line key={a} x1={20} y1={20} x2={20 + 12 * Math.cos((a * Math.PI) / 180)} y2={20 + 12 * Math.sin((a * Math.PI) / 180)} stroke={cut} strokeWidth={0.9} strokeLinecap="round" />
          ))}
        </>
      )}
    </G>
  );
}

export function Motif({ kind = 'lotus', color = C.rani, cut, size = 40 }: { kind?: MotifKind; color?: string; cut?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <MotifG kind={kind} color={color} cut={cut} />
    </Svg>
  );
}

/** Pichwai border: zari hairlines top and bottom with a running row of small lotuses and dots. */
export function LotusBorder({ color, cut, height = 18, style }: { color: string; cut: string; height?: number; style?: ViewStyle }) {
  const id = 'border' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const w = height * 1.7;
  const s = (height * 0.7) / 40;
  return (
    <View style={[{ height }, style]} pointerEvents="none">
      <Svg width="100%" height={height}>
        <Defs>
          <Pattern id={id} patternUnits="userSpaceOnUse" width={w} height={height}>
            <MotifG kind="lotus" color={color} cut={cut} x={height * 0.55} y={height * 0.5} s={s} />
            <Circle cx={height * 1.3} cy={height * 0.55} r={height * 0.07} fill={color} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width="100%" height={height} fill={`url(#${id})`} />
        <Line x1={0} x2="100%" y1={0.5} y2={0.5} stroke={color} strokeWidth={1} />
        <Line x1={0} x2="100%" y1={height - 0.5} y2={height - 0.5} stroke={color} strokeWidth={1} />
      </Svg>
    </View>
  );
}

// Kamal talai, composed in a 100x100 field: pads [x, y, r], flowers [kind, x, y, scale], ripples [x, y, rx].
const PADS: [number, number, number][] = [[10, 93, 11], [33, 86, 7], [57, 96, 13], [83, 89, 9], [95, 72, 5], [5, 74, 5], [47, 74, 4], [71, 76, 3.5], [24, 66, 3], [78, 52, 2.5], [18, 44, 2]];
const FLOWERS: ['lotus' | 'bud', number, number, number][] = [['lotus', 42, 80, 0.5], ['lotus', 88, 79, 0.34], ['lotus', 11, 66, 0.28], ['bud', 25, 73, 0.42], ['bud', 70, 66, 0.36], ['bud', 96, 58, 0.26]];
const RIPPLES: [number, number, number][] = [[22, 80, 9], [66, 88, 11], [88, 62, 6], [40, 62, 5]];

/** A lotus pond, weighted to the bottom edge so packshots stand in it and the top stays quiet. */
export function PondField({ color, flower = C.rani }: { color: string; flower?: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute' }} pointerEvents="none">
      <G opacity={0.4}>
        {RIPPLES.map(([x, y, rx]) => (
          <Path key={`${x}${y}`} d={`M${x - rx} ${y} Q${x} ${y + rx * 0.35} ${x + rx} ${y}`} stroke={color} strokeWidth={0.5} fill="none" strokeLinecap="round" />
        ))}
      </G>
      <G opacity={0.32}>
        {PADS.map(([x, y, r]) => (
          <G key={`${x}${y}`}>
            <Path d={`M${x} ${y} L${x - r * 0.25} ${y - r * 0.55} A${r} ${r * 0.55} 0 1 0 ${x + r * 0.25} ${y - r * 0.55} Z`} fill={color} />
          </G>
        ))}
      </G>
      <G opacity={0.6}>
        {FLOWERS.map(([k, x, y, sc]) => (
          <MotifG key={`${x}${y}`} kind={k} color={flower} cut="transparent" x={x} y={y - 10 * sc} s={sc} />
        ))}
      </G>
    </Svg>
  );
}

export function BrandMark({ size = 40, color = C.petal, ground = C.night }: { size?: number; color?: string; ground?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={0} y={0} width={40} height={40} rx={11} fill={ground} />
      <MotifG kind="lotus" color={color} cut={ground} y={19} s={0.8} />
      <Circle cx={20} cy={31.5} r={1.6} fill={C.marigold} />
    </Svg>
  );
}
