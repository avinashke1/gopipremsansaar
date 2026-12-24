// Illustrated DEMO packshots. Every form shares one 100x120 frame and one ground line, so products sit at the same scale.
import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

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
  // The owner's Laddu Gopal photo (300 x 365).
  if (form === 'idol')
    return (
      <View style={{ width: size, height: size * 1.2, justifyContent: 'flex-end' }}>
        <Image source={require('../../assets/images/laddu-gopal.png')} style={{ width: size, height: (size * 365) / 300 }} />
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
      {form === 'mala' && (
        <G>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <Circle key={i} cx={50 + 28 * Math.sin(a)} cy={62 - 36 * Math.cos(a)} r={4.4} fill={i % 2 ? KRAFT : KRAFT_DEEP} />;
          })}
          <Circle cx={50} cy={101} r={6} fill={d.ink} />
          <Path d="M47 105 L44 113 M50 106 L50 114 M53 105 L56 113" stroke={d.ink} strokeWidth={1.8} strokeLinecap="round" />
        </G>
      )}
      {form === 'counter' && (
        <G>
          <Rect x={24} y={46} width={52} height={62} rx={18} fill={d.ink} />
          <Rect x={33} y={56} width={34} height={20} rx={3} fill="#DDE8D2" />
          <Path d="M38 61 h6 v10 M50 61 h6 v5 h-6 v5 h6 M60 61 v10" stroke={AMBER_DEEP} strokeWidth={1.8} fill="none" />
          <Circle cx={50} cy={91} r={9} fill={C.card} />
        </G>
      )}
      {form === 'incense' && (
        <G>
          {[-14, -5, 4, 13].map((r) => (
            <G key={r} rotation={r} origin="50, 100">
              <Line x1={50} y1={70} x2={50} y2={20} stroke={AMBER_DEEP} strokeWidth={2.4} strokeLinecap="round" />
              <Circle cx={50} cy={18} r={2.4} fill="#E4632A" />
            </G>
          ))}
          <Rect x={30} y={64} width={40} height={44} rx={5} fill={d.ink} />
          <MotifG kind={motif} color={C.card} tip={C.card} x={50} y={86} s={0.42} />
        </G>
      )}
      {form === 'poshak' && (
        <G>
          <Path d="M38 34 Q50 42 62 34 L70 40 L64 56 L58 52 L60 62 L84 102 Q50 116 16 102 L40 62 L42 52 L36 56 L30 40 Z" fill={d.ink} />
          <Path d="M22 96 Q50 108 78 96" stroke="#F4D57A" strokeWidth={3} fill="none" />
          <Path d="M40 62 Q50 67 60 62" stroke="#F4D57A" strokeWidth={4} fill="none" />
          {[34, 50, 66].map((x) => (
            <Circle key={x} cx={x} cy={84} r={2.6} fill={C.card} />
          ))}
        </G>
      )}
      {form === 'mukut' && (
        <G>
          <Path d="M50 44 C36 30 40 10 52 8 C66 12 62 32 50 44 Z" fill="#2F6B4A" />
          <Circle cx={51} cy={22} r={6} fill="#2E5A6E" />
          <Path d="M18 104 L24 56 L36 74 L50 42 L64 74 L76 56 L82 104 Z" fill="#D9A62E" />
          <Rect x={18} y={98} width={64} height={11} rx={3} fill="#A8780F" />
          {[32, 50, 68].map((x) => (
            <Circle key={x} cx={x} cy={90} r={4} fill={d.ink} />
          ))}
        </G>
      )}
      {form === 'diya' && (
        <G>
          <Path d="M50 38 C38 56 42 70 50 72 C58 70 62 56 50 38 Z" fill="#F29A2E" />
          <Path d="M50 54 C45 63 46 69 50 70 C54 69 55 63 50 54 Z" fill="#FFE08A" />
          <Path d="M16 74 Q50 82 84 74 Q78 100 50 100 Q22 100 16 74 Z" fill="#D9A62E" />
          <Path d="M36 98 L64 98 L70 109 L30 109 Z" fill="#A8780F" />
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
