import { TextStyle } from 'react-native';

// Tulsi & Kesar: herb-tinted white ground, holy-basil green for every action, kesar (saffron) for state and offers.
export const C = {
  ground: '#FAFAF6', // app ground, white touched with tulsi
  card: '#FFFFFF',
  sunk: '#F0F1EA', // search fields, steppers, progress tracks
  line: '#E2E4DA', // hairlines
  ink: '#1C2620',
  inkSoft: '#3F4A43',
  inkMute: '#6B756E',

  primary: '#2E5B46', // tulsi: buttons, active tab, selection
  primaryDeep: '#1F4334',
  primaryTint: '#E3EEE6',
  onPrimary: '#FFFFFF',

  accent: '#D2691E', // kesar: progress, current state, active dot (fills only)
  accentInk: '#AD5212', // kesar text: links, offer badges
  accentTint: '#FBEBDD',

  success: '#2F7D4F', // in stock, savings, delivered
  successTint: '#E5F1E9',
  danger: '#B42318',
  dangerTint: '#FBE7E4',
  info: '#2E5A6E', // neel: information notices
  infoTint: '#E3EBEE',

  stage: '#E6EFE7', // default ground behind packshots
  whatsapp: '#25D366', // brand green, WhatsApp icon only
  scrim: 'rgba(28,38,32,0.45)',
  ripple: 'rgba(28,38,32,0.08)',
  rippleOnDark: 'rgba(255,255,255,0.2)',
} as const;

// Category stages. Keys are catalogue data; values are sacred-herb tints.
export type Dye = 'leaf' | 'gold' | 'madder' | 'indigo' | 'bark' | 'neem';

export const DYES: Record<Dye, { ink: string; tint: string; deep: string }> = {
  leaf: { ink: '#2F6B4A', tint: '#E6EFE7', deep: '#1F4A33' }, // tulsi
  gold: { ink: '#9A5A14', tint: '#F8ECCB', deep: '#6B3E0C' }, // haldi
  madder: { ink: '#A2385E', tint: '#F5E2DC', deep: '#6E2440' }, // kumkum
  indigo: { ink: '#2E5A6E', tint: '#E3EBEE', deep: '#1E3E4D' }, // neel
  bark: { ink: '#8A4B2A', tint: '#F3EADB', deep: '#5C301A' }, // chandan
  neem: { ink: '#3D7A62', tint: '#E4EEE9', deep: '#26503F' }, // neem
};

export const F = {
  display: 'Hind_600SemiBold',
  displayBold: 'Hind_700Bold',
  body: 'Mukta_400Regular',
  medium: 'Mukta_500Medium',
  semibold: 'Mukta_600SemiBold',
  bold: 'Mukta_700Bold',
};

const head = { fontFamily: F.display, color: C.ink, includeFontPadding: false } as const;

// Hind for headings, Mukta for everything people read and tap.
export const T = {
  display: { ...head, fontSize: 30, lineHeight: 38 },
  headline: { ...head, fontSize: 24, lineHeight: 31 },
  title: { ...head, fontSize: 19, lineHeight: 25 },
  titleSm: { fontFamily: F.semibold, fontSize: 16, lineHeight: 22, color: C.ink },
  bodyLg: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.inkSoft },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  bodySm: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.inkSoft },
  button: { fontFamily: F.semibold, fontSize: 15, lineHeight: 20, color: C.ink },
  label: { fontFamily: F.semibold, fontSize: 14, lineHeight: 18, color: C.ink },
  labelMd: { fontFamily: F.semibold, fontSize: 13, lineHeight: 17, color: C.ink },
  labelSm: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16, color: C.inkSoft },
  tag: { fontFamily: F.bold, fontSize: 10, lineHeight: 14, letterSpacing: 0.6, color: C.inkMute },
  price: { fontFamily: F.bold, fontSize: 16, lineHeight: 20, color: C.ink, fontVariant: ['tabular-nums'] },
  priceMd: { fontFamily: F.bold, fontSize: 20, lineHeight: 26, color: C.ink, fontVariant: ['tabular-nums'] },
  priceLg: { fontFamily: F.bold, fontSize: 24, lineHeight: 30, color: C.ink, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { xs: 4, sm: 8, md: 12, lg: 18, xl: 24, pill: 999 } as const;

// Elevation: lift for cards and tiles (border does the work on Android, shadow adds depth), bar for sticky footers, fab for the cart button.
export const lift = {
  shadowColor: '#1C2620',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

export const shadow = {
  shadowColor: '#1C2620',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: -2 },
  elevation: 8,
} as const;

export const fab = {
  shadowColor: '#AD5212',
  shadowOpacity: 0.3,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 6,
} as const;
