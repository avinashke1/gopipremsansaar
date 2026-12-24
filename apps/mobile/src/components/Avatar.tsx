import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { initials } from '@/lib/userName';
import type { Gender } from '@/store/app';
import { C, F, S } from '@/theme';

import { GopiHead } from './Jhula';
import { Chip, Icon, Txt } from './ui';

const skin = '#F1C096';

/** The default pictures: a gopi or a gwala, head and shoulders, around a face centred on -10,121. */
function Portrait({ gender, size }: { gender: Gender; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-37 93 54 54">
      <Circle cx={-10} cy={120} r={27} fill={gender === 'female' ? '#FBE3E8' : '#DCEBFA'} />
      {gender === 'female' ? (
        <G>
          <Path d="M-10 94c-18 0-24 14-22 28l-6 25h56l-6-25c2-14-4-28-22-28z" fill="#F7C948" />
          <Path d="M-27 147q2-13 17-12q15-1 17 12z" fill="#1F7A72" />
          <Path d="M-15 134h10v5q-5 4-10 0z" fill={skin} />
          <GopiHead />
          <Path d="M-19 140q9 8 18 0" stroke="#F4D57A" strokeWidth={2} fill="none" />
        </G>
      ) : (
        <G>
          <Path d="M-31 147q3-13 21-12q18-1 21 12z" fill="#F2A93B" />
          <Path d="M-24 138l10 9h-9z" fill="#C2356B" />
          <Path d="M-15 132h10v7q-5 4-10 0z" fill={skin} />
          <Circle cx={-10} cy={121} r={16.5} fill={skin} />
          {/* hair at the sides, then the pagdi with its mor pankh */}
          <Path d="M-27 118q-3 12 3 16l1-16zM7 118q3 12-3 16l-1-16z" fill="#2A1A12" />
          <Path d="M-8 106q-4-10 3-13q8 3 1 13z" fill="#2F6B4A" />
          <Circle cx={-5} cy={98} r={2.4} fill="#2E5A6E" />
          <Path d="M-28 116q0-16 18-16t18 16q-18-7-36 0z" fill="#E4632A" />
          <Path d="M-27 113q17-8 34 0" stroke="#F4D57A" strokeWidth={2.4} fill="none" />
          <Circle cx={-10} cy={108} r={2.4} fill="#F4D57A" />
          <Ellipse cx={-14} cy={123} rx={2.6} ry={3.3} fill="#2A1A12" />
          <Ellipse cx={-2} cy={123} rx={2.6} ry={3.3} fill="#2A1A12" />
          <Circle cx={-13} cy={121.8} r={1} fill="#fff" />
          <Circle cx={-1} cy={121.8} r={1} fill="#fff" />
          <Path d="M-18 117q4-3 7-1M-5 116q4-2 7 1" stroke="#2A1A12" strokeWidth={1.4} strokeLinecap="round" fill="none" />
          <Circle cx={-18} cy={129.5} r={3.3} fill="#F0776C" opacity={0.4} />
          <Circle cx={-2 + 5} cy={129.5} r={3.3} fill="#F0776C" opacity={0.4} />
          <Path d="M-8 112v6" stroke="#D2321E" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M-12.5 130q4.5 5 9 0" stroke="#B03A30" strokeWidth={1.8} strokeLinecap="round" fill="none" />
        </G>
      )}
    </Svg>
  );
}

export function Avatar({ name, photo, gender, size = 60 }: { name?: string; photo?: string; gender?: Gender; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (photo) return <Image source={{ uri: photo }} style={[shape, { backgroundColor: C.sunk }]} accessibilityLabel="Your photo" />;
  if (gender)
    return (
      <View style={[shape, { overflow: 'hidden' }]} accessible accessibilityRole="image" accessibilityLabel={gender === 'female' ? 'Gopi avatar' : 'Gwala avatar'}>
        <Portrait gender={gender} size={size} />
      </View>
    );
  const letters = initials(name);
  return (
    <View style={[shape, { backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }]}>
      {letters ? (
        <Txt v="title" style={{ color: C.onPrimary, fontFamily: F.displayBold, fontSize: size * 0.32, lineHeight: size * 0.42 }}>
          {letters}
        </Txt>
      ) : (
        <Icon name="account" size={size * 0.55} color={C.onPrimary} />
      )}
    </View>
  );
}

/** Optional: it only chooses the default picture. */
export function GenderChips({ value, onChange }: { value?: Gender; onChange: (g?: Gender) => void }) {
  return (
    <View style={{ gap: S.sm }}>
      <Txt v="titleSm">Gender (optional)</Txt>
      <View style={{ flexDirection: 'row', gap: S.sm }}>
        <Chip label="Female" selected={value === 'female'} onPress={() => onChange(value === 'female' ? undefined : 'female')} />
        <Chip label="Male" selected={value === 'male'} onPress={() => onChange(value === 'male' ? undefined : 'male')} />
      </View>
      <Txt v="bodySm">Picks your default picture: a Gopi or a Gwala.</Txt>
    </View>
  );
}
