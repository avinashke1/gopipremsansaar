// Carved-block motifs, drawn as the block would print them: solid ink, no outlines.
import { useId } from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Pattern, Rect} from 'react-native-svg';

import { C } from '@/theme';

export type MotifKind = 'buti' | 'sprig' | 'rosette';

const PETAL = 'M20 17 C16.5 13 16.5 7 20 3.5 C23.5 7 23.5 13 20 17 Z';
const SPRIG = [
  'M20 30 C13 30 8 25 7 19 C13 19 18 23 20 30 Z',
  'M20 30 C27 30 32 25 33 19 C27 19 22 23 20 30 Z',
  'M20 20 C14 20 10 16 9 11 C14 11 18 14 20 20 Z',
  'M20 20 C26 20 30 16 31 11 C26 11 22 14 20 20 Z',
  'M20 9.5 C17 7.5 17 3.5 20 1 C23 3.5 23 7.5 20 9.5 Z',
];

/** Motif in a 40x40 box, centred at (x, y), scaled by s. For use inside an <Svg>. */
export function MotifG({ kind, color, cut = C.cotton, x = 20, y = 20, s = 1 }: { kind: MotifKind; color: string; cut?: string; x?: number; y?: number; s?: number }) {
  return (
    <G transform={`translate(${x - 20 * s} ${y - 20 * s}) scale(${s})`}>
      {kind === 'buti' && (
        <>
          {[0, 90, 180, 270].map((r) => (
            <Path key={r} d={PETAL} fill={color} transform={`rotate(${r} 20 20)`} />
          ))}
          {[45, 135, 225, 315].map((r) => (
            <Circle key={r} cx={20 + 11 * Math.cos((r * Math.PI) / 180)} cy={20 + 11 * Math.sin((r * Math.PI) / 180)} r={2} fill={color} />
          ))}
          <Circle cx={20} cy={20} r={3.2} fill={color} />
          <Circle cx={20} cy={20} r={1.3} fill={cut} />
        </>
      )}
      {kind === 'sprig' && (
        <>
          <Path d="M20 37 C20 28 20 18 20 6" stroke={color} strokeWidth={1.8} fill="none" />
          {SPRIG.map((d) => (
            <Path key={d} d={d} fill={color} />
          ))}
        </>
      )}
      {kind === 'rosette' && (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <Circle key={i} cx={20 + 12 * Math.cos((i * Math.PI) / 4)} cy={20 + 12 * Math.sin((i * Math.PI) / 4)} r={3} fill={color} />
          ))}
          <Circle cx={20} cy={20} r={6} fill={color} />
          <Circle cx={20} cy={20} r={2.4} fill={cut} />
        </>
      )}
    </G>
  );
}

export function Motif({ kind = 'buti', color = C.leaf, cut, size = 40 }: { kind?: MotifKind; color?: string; cut?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <MotifG kind={kind} color={color} cut={cut} />
    </Svg>
  );
}

/** Kinari: the printed border band of a textile, ruled top and bottom with a repeating buti. */
export function BlockBorder({ color, cut, height = 18, style }: { color: string; cut: string; height?: number; style?: ViewStyle }) {
  const id = 'kinari' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const w = height * 1.6;
  const s = (height * 0.62) / 40;
  return (
    <View style={[{ height }, style]} pointerEvents="none">
      <Svg width="100%" height={height}>
        <Defs>
          <Pattern id={id} patternUnits="userSpaceOnUse" width={w} height={height}>
            <MotifG kind="buti" color={color} cut={cut} x={height * 0.5} y={height / 2} s={s} />
            <Circle cx={height * 1.18} cy={height / 2} r={height * 0.07} fill={color} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width="100%" height={height} fill={`url(#${id})`} />
        <Line x1={0} x2="100%" y1={0.75} y2={0.75} stroke={color} strokeWidth={1.5} />
        <Line x1={0} x2="100%" y1={height - 0.75} y2={height - 0.75} stroke={color} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}

/** Field of scattered motifs at low contrast, the body of a printed cloth. */
export function PrintField({ color, kind = 'buti', gap = 44 }: { color: string; kind?: MotifKind; gap?: number }) {
  const id = 'field' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }} pointerEvents="none">
      <Defs>
        <Pattern id={id} patternUnits="userSpaceOnUse" width={gap} height={gap}>
          <MotifG kind={kind} color={color} cut="transparent" x={gap / 4} y={gap / 4} s={0.42} />
          <MotifG kind={kind} color={color} cut="transparent" x={(gap * 3) / 4} y={(gap * 3) / 4} s={0.42} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function BrandMark({ size = 40, color = C.goldTint, ground = C.leaf }: { size?: number; color?: string; ground?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={0} y={0} width={40} height={40} rx={10} fill={ground} />
      <MotifG kind="buti" color={color} cut={ground} s={0.78} />
    </Svg>
  );
}
