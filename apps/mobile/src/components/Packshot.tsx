// Illustrated DEMO packshots. Every form shares one 100x120 frame and one ground line, so products sit at the same scale.
import { View } from 'react-native';
import Svg, { Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import type { Form } from '@/data/catalog';
import { C, DYES, PALETTES, type Dye } from '@/theme';

import { Jhula } from './Jhula';

import { MotifG, type MotifKind } from './Motif';

const AMBER = '#7B4A22';
const AMBER_DEEP = '#5C3517';
const KRAFT = '#C9A776';
const KRAFT_DEEP = '#A9875A';
const WHITE = '#FAF6EE';

export function Packshot({ form, dye, size = 120, motif = 'sprig' }: { form: Form; dye: Dye; size?: number; motif?: MotifKind }) {
  const d = DYES[dye];
  // Same 100x120 footprint as the packs, so thumbnails need no special case.
  if (form === 'jhulaArch' || form === 'jhulaBeam' || form === 'jhulaRound')
    return (
      <View style={{ width: size, height: size * 1.2, justifyContent: 'flex-end' }}>
        <Jhula shape={form.slice(5).toLowerCase() as 'arch' | 'beam' | 'round'} width={size} seat={PALETTES.jhula.primary} />
      </View>
    );
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      <Ellipse cx={50} cy={110} rx={form === 'bar' ? 40 : 30} ry={4} fill="#3A2A12" opacity={0.13} />
      {form === 'bottle' && (
        <G>
          <Path d="M30 50 C30 38 40 33 44 31 L44 20 L56 20 L56 31 C60 33 70 38 70 50 L70 102 Q70 108 64 108 L36 108 Q30 108 30 102 Z" fill={AMBER} />
          <Rect x={40} y={8} width={20} height={14} rx={3} fill={d.deep} />
          <Rect x={33} y={56} width={34} height={40} rx={2} fill={C.card} />
          <Rect x={33} y={56} width={34} height={7} fill={d.ink} />
          <Rect x={33} y={91} width={34} height={2.5} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={50} y={77} s={0.42} />
          <Rect x={63} y={44} width={3} height={58} rx={1.5} fill="#fff" opacity={0.16} />
        </G>
      )}
      {form === 'dropper' && (
        <G>
          <Path d="M36 62 C36 54 42 52 44 51 L44 46 L56 46 L56 51 C58 52 64 54 64 62 L64 102 Q64 108 58 108 L42 108 Q36 108 36 102 Z" fill={AMBER_DEEP} />
          <Path d="M44 38 L44 22 C44 12 56 12 56 22 L56 38 Z" fill="#2A241C" />
          <Rect x={41} y={35} width={18} height={12} rx={2} fill={d.deep} />
          <Rect x={38} y={68} width={24} height={30} rx={2} fill={C.card} />
          <Rect x={38} y={68} width={24} height={5} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={50} y={86} s={0.32} />
          <Rect x={58} y={60} width={2.5} height={42} rx={1.2} fill="#fff" opacity={0.16} />
        </G>
      )}
      {form === 'jar' && (
        <G>
          <Rect x={22} y={52} width={56} height={56} rx={9} fill={WHITE} />
          <Rect x={64} y={56} width={10} height={48} rx={5} fill="#000" opacity={0.05} />
          <Rect x={22} y={62} width={56} height={34} fill={d.tint} />
          <Rect x={22} y={62} width={56} height={3} fill={d.ink} />
          <Rect x={22} y={93} width={56} height={3} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={50} y={79} s={0.46} />
          <Rect x={24} y={38} width={52} height={16} rx={3} fill={d.deep} />
          {[30, 38, 46, 54, 62, 70].map((x) => (
            <Line key={x} x1={x} x2={x} y1={40} y2={52} stroke="#000" strokeOpacity={0.15} strokeWidth={1.2} />
          ))}
        </G>
      )}
      {form === 'pouch' && (
        <G>
          <Path d="M26 24 L74 24 L77 103 Q77 108 72 108 L28 108 Q23 108 23 103 Z" fill={KRAFT} />
          <Rect x={26} y={24} width={48} height={8} fill={KRAFT_DEEP} />
          <Line x1={27} x2={73} y1={39} y2={39} stroke={KRAFT_DEEP} strokeWidth={1.4} />
          <Rect x={32} y={48} width={36} height={46} rx={2} fill={C.card} />
          <Rect x={32} y={48} width={36} height={7} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={50} y={75} s={0.46} />
          <Path d="M25 103 Q50 97 75 103" stroke={KRAFT_DEEP} strokeWidth={1.2} fill="none" />
        </G>
      )}
      {form === 'box' && (
        <G>
          <Path d="M66 30 L78 23 L78 101 L66 108 Z" fill={d.deep} />
          <Path d="M26 30 L38 23 L78 23 L66 30 Z" fill={d.ink} />
          <Rect x={26} y={30} width={40} height={78} fill={d.tint} />
          <Rect x={26} y={30} width={40} height={13} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={46} y={68} s={0.5} />
          <Rect x={26} y={94} width={40} height={3} fill={d.ink} />
          <Rect x={26} y={99} width={40} height={1.5} fill={d.ink} />
        </G>
      )}
      {form === 'tube' && (
        <G>
          <Path d="M30 22 L70 22 L62 96 L38 96 Z" fill={WHITE} />
          <Path d="M60 22 L70 22 L62 96 L56 96 Z" fill="#000" opacity={0.05} />
          <Rect x={28} y={15} width={44} height={9} rx={1} fill="#E7DECC" />
          {[33, 39, 45, 51, 57, 63, 69].map((x) => (
            <Line key={x} x1={x} x2={x} y1={16} y2={23} stroke="#000" strokeOpacity={0.12} strokeWidth={1} />
          ))}
          <Rect x={33} y={36} width={34} height={6} fill={d.ink} />
          <MotifG kind={motif} color={d.ink} tip={d.ink} x={50} y={63} s={0.42} />
          <Rect x={40} y={95} width={20} height={13} rx={2} fill={d.deep} />
        </G>
      )}
      {form === 'bar' && (
        <G>
          <Rect x={12} y={60} width={76} height={46} rx={7} fill={WHITE} />
          <Path d="M12 67 L22 60 M88 67 L78 60 M12 99 L22 106 M88 99 L78 106" stroke="#000" strokeOpacity={0.08} strokeWidth={1.2} />
          <Rect x={38} y={60} width={24} height={46} fill={d.ink} />
          <MotifG kind={motif} color={C.card} tip={C.card} x={50} y={83} s={0.5} />
        </G>
      )}
    </Svg>
  );
}
