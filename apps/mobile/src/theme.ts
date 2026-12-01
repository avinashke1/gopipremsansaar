import { TextStyle } from 'react-native';

// Pichwai lotus pond: night-indigo shell, rani-pink action, marigold offers, lotus-leaf green success.
export const C = {
  ground: '#FBF5F3', // petal blush, app ground
  card: '#FFFFFF',
  sunk: '#F2E8E5',
  line: '#E9DCD8',
  ink: '#1A1B33',
  inkSoft: '#4B4C66',
  inkMute: '#6A6B84',

  night: '#152A4E', // shell: headers, auth, intro
  nightMid: '#22407A',
  onNight: '#FFF8F2',
  onNightSoft: '#C6D0E8',
  zari: '#D9B45A', // gold hairlines on night

  rani: '#C2185B', // every action
  raniDeep: '#9A0F45', // links, text on rani tint
  raniTint: '#FCE4EE',
  onRani: '#FFFFFF',
  petal: '#F4A6C1', // drawn lotus petals on night

  marigold: '#F2A20C', // offers, discount pills, progress, current state
  marigoldTint: '#FFF0CC',
  marigoldInk: '#744700',

  lotus: '#2C7A4B', // in stock, savings, delivered
  lotusTint: '#DFF1E5',

  sindoor: '#C4321C', // errors
  sindoorTint: '#FBE1DB',

  peacock: '#0D7380', // info, DEMO tags, list icons
  peacockTint: '#DCEFF1',

  pond: '#E9F2EC', // one ground behind every packshot
  marigoldLine: '#E6D3A3', // progress track on marigoldTint
  scrim: 'rgba(21,42,78,0.5)', // night, behind sheets
  ripple: 'rgba(26,27,51,0.08)',
} as const;

// Category pigments. Keys are catalogue data; values are Pichwai pigments.
export type Dye = 'leaf' | 'gold' | 'madder' | 'indigo' | 'bark' | 'neem';

export const DYES: Record<Dye, { ink: string; tint: string; deep: string }> = {
  leaf: { ink: '#3A8A57', tint: '#E0F2E6', deep: '#1D5534' }, // lotus leaf
  gold: { ink: '#E39400', tint: '#FFEFC8', deep: '#7A4A00' }, // marigold
  madder: { ink: '#C2185B', tint: '#FCE3EE', deep: '#86103F' }, // rani
  indigo: { ink: '#3557A0', tint: '#E3E9F7', deep: '#152A4E' }, // night
  bark: { ink: '#D0522A', tint: '#FDE6DC', deep: '#8C3016' }, // kesar
  neem: { ink: '#0D7F8C', tint: '#DAF0F2', deep: '#0A4F58' }, // peacock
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
  bodyLg: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.inkSoft },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  bodySm: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.inkSoft },
  button: { fontFamily: F.semibold, fontSize: 15, lineHeight: 20, color: C.ink },
  label: { fontFamily: F.semibold, fontSize: 14, lineHeight: 18, color: C.ink },
  labelMd: { fontFamily: F.semibold, fontSize: 13, lineHeight: 17, color: C.ink },
  labelSm: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16, color: C.inkSoft },
  tag: { fontFamily: F.bold, fontSize: 10, lineHeight: 14, letterSpacing: 0.6, color: C.peacock },
  price: { fontFamily: F.bold, fontSize: 16, lineHeight: 20, color: C.ink, fontVariant: ['tabular-nums'] },
  priceMd: { fontFamily: F.bold, fontSize: 20, lineHeight: 26, color: C.ink, fontVariant: ['tabular-nums'] },
  priceLg: { fontFamily: F.bold, fontSize: 24, lineHeight: 30, color: C.ink, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { xs: 4, sm: 8, md: 12, lg: 18, xl: 24, pill: 999 } as const;

export const shadow = {
  shadowColor: '#1A1B33',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
