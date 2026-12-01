import { TextStyle } from 'react-native';

// Hand-block print world: unbleached cotton ground, natural-dye inks.
export const C = {
  cotton: '#F6F0E3', // app ground
  card: '#FCF9F2',
  sunk: '#EDE4D1',
  line: '#DDD2BC',
  ink: '#1E1B16',
  inkSoft: '#544C40',
  inkMute: '#6F6555',

  leaf: '#1F4D3A', // primary dye
  leafMid: '#3B7154',
  leafTint: '#DCE7D6',
  onLeaf: '#FCF9F2',
  onLeafSoft: '#C9DCCB',

  gold: '#B08429', // harda / turmeric
  goldTint: '#F2E4C1',
  goldInk: '#6B4E12',

  madder: '#A3392A', // discount, errors
  madderTint: '#F6DED6',

  indigo: '#2D4A7A', // info, links
  indigoTint: '#DEE5F1',

  bark: '#6B4A2E',
  barkTint: '#EDDFCF',
  neem: '#5E6B2E',
  neemTint: '#E6E8CF',
} as const;

export type Dye = 'leaf' | 'gold' | 'madder' | 'indigo' | 'bark' | 'neem';

export const DYES: Record<Dye, { ink: string; tint: string; deep: string }> = {
  leaf: { ink: C.leafMid, tint: C.leafTint, deep: C.leaf },
  gold: { ink: C.gold, tint: C.goldTint, deep: C.goldInk },
  madder: { ink: C.madder, tint: C.madderTint, deep: '#7A2A1F' },
  indigo: { ink: C.indigo, tint: C.indigoTint, deep: '#1F3559' },
  bark: { ink: C.bark, tint: C.barkTint, deep: '#4A321F' },
  neem: { ink: C.neem, tint: C.neemTint, deep: '#434D1F' },
};

export const F = {
  display: 'Eczar_600SemiBold',
  displayBold: 'Eczar_700Bold',
  body: 'Mukta_400Regular',
  medium: 'Mukta_500Medium',
  semibold: 'Mukta_600SemiBold',
  bold: 'Mukta_700Bold',
};

// Material type roles, brand faces themed in.
export const T = {
  display: { fontFamily: F.display, fontSize: 30, lineHeight: 38, color: C.ink },
  headline: { fontFamily: F.display, fontSize: 23, lineHeight: 30, color: C.ink },
  title: { fontFamily: F.display, fontSize: 19, lineHeight: 26, color: C.ink },
  titleSm: { fontFamily: F.semibold, fontSize: 16, lineHeight: 22, color: C.ink },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  bodySm: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.inkSoft },
  label: { fontFamily: F.semibold, fontSize: 14, lineHeight: 18, color: C.ink },
  labelSm: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16, color: C.inkSoft },
  price: { fontFamily: F.bold, fontSize: 16, lineHeight: 20, color: C.ink, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { sm: 6, md: 10, lg: 14, pill: 999 } as const;

export const shadow = {
  shadowColor: '#3A2A12',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
