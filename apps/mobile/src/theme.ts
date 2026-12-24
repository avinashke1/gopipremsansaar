import { createContext, useContext } from 'react';
import { TextStyle } from 'react-native';

// Four palettes with identical keys: Mor Pankh (Care), Sindoor (Jhula) Haldi (Collection) and a neutral one for the shared
// Sansaar screens (cart, checkout, account). Screens pick one with <Pal value={...}>; parts read it with usePal().
const base = {
  card: '#FFFFFF',
  onPrimary: '#FFFFFF',
  success: '#1F7A4A',
  successTint: '#E4F2EA',
  danger: '#B3261E', // close to Sindoor: always pair with an icon or words
  dangerTint: '#FBE7E5',
  info: '#2E5A6E',
  infoTint: '#E5EEF2',
  whatsapp: '#25D366', // brand green, WhatsApp icon only
};

const neutral = {
  ...base,
  // "Yamuna": a soft, calm blue for everything outside the shops.
  ground: '#F5F8FC',
  sunk: '#E9EFF8',
  line: '#DCE4F0',
  ink: '#1F2A3A',
  inkSoft: '#47536A',
  inkMute: '#646F85',
  primary: '#3D5A8C',
  primaryDeep: '#2E4670',
  primaryTint: '#E6EDF8',
  accent: '#CFE0F7', // fills only
  onAccent: '#1F3356',
  accentInk: '#33558A',
  accentTint: '#EAF1FB',
  stage: '#E9EFF8',
  scrim: 'rgba(31,42,58,0.45)',
  ripple: 'rgba(31,42,58,0.08)',
  rippleOnDark: 'rgba(255,255,255,0.2)',
};

export type Palette = typeof neutral;

export const C: Palette = neutral;

export const PALETTES: { sansaar: Palette; care: Palette; jhula: Palette; collection: Palette } = {
  sansaar: neutral,
  care: {
    ...neutral,
    ground: '#F3F9F3',
    sunk: '#E4F1E5',
    line: '#D6E8D8',
    primary: '#23704A',
    primaryDeep: '#165037',
    primaryTint: '#DFF0E3',
    accent: '#BFE6A8',
    onAccent: '#123D27',
    accentInk: '#3C6B1E',
    accentTint: '#ECF7E2',
    stage: '#E4F1E5',
  },
  jhula: {
    ...neutral,
    ground: '#FFF8F3',
    sunk: '#F8E7DC',
    line: '#F0DCCF',
    primary: '#B23A17',
    primaryDeep: '#842A10',
    primaryTint: '#FBE6DA',
    accent: '#FFD9A8',
    onAccent: '#5A1E0B',
    accentInk: '#A53512',
    accentTint: '#FFF0DB',
    stage: '#F8E7DC',
  },
  // "Pitambar": the haldi ochre of Krishna's dress.
  collection: {
    ...neutral,
    ground: '#FDF9EE',
    sunk: '#F6ECCF',
    line: '#EDE0BA',
    primary: '#85590A',
    primaryDeep: '#5F3F05',
    primaryTint: '#F8EDCB',
    accent: '#FFE08A',
    onAccent: '#4A3103',
    accentInk: '#7A5208',
    accentTint: '#FFF4CF',
    stage: '#F6ECCF',
  },
};

export const Pal = createContext<Palette>(neutral);
export const usePal = () => useContext(Pal);

// Category stages. Keys are catalogue data; values are sacred-herb tints.
/** Matki clay, and its darker shade for filled surfaces. */
export const CLAY = '#A4623A';
export const CLAY_DEEP = '#6B3A20';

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
  display: 'Sora_600SemiBold',
  displayBold: 'Sora_700Bold',
  body: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_800ExtraBold',
};

// Sora and Manrope have no Devanagari. Android then measures with the wrong font and cuts the last
// word off, so Hindi is set in the system font at the matching weight.
// Only regular and bold: with 500/600 Android still measured short and dropped the last word.
const BOLD: string[] = [F.display, F.displayBold, F.semibold, F.bold];

export const hindiFont = (shown: unknown, fontFamily?: string) =>
  /[\u0900-\u097F]/.test(String(shown)) ? ({ fontFamily: 'sans-serif', letterSpacing: 0, fontWeight: BOLD.includes(fontFamily ?? F.body) ? '700' : '400' } as const) : null;

const head = { fontFamily: F.display, color: C.ink, includeFontPadding: false } as const;

// Sora for headings, Manrope for everything people read and tap.
export const T = {
  display: { ...head, fontSize: 30, lineHeight: 38, letterSpacing: -0.6 },
  headline: { ...head, fontSize: 22, lineHeight: 29, letterSpacing: -0.4 },
  title: { ...head, fontSize: 18, lineHeight: 25, letterSpacing: -0.2 },
  titleSm: { fontFamily: F.semibold, fontSize: 16, lineHeight: 22, color: C.ink },
  bodyLg: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.inkSoft },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  bodySm: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.inkSoft },
  button: { fontFamily: F.semibold, fontSize: 15, lineHeight: 20, color: C.ink },
  label: { fontFamily: F.semibold, fontSize: 14, lineHeight: 18, color: C.ink },
  labelMd: { fontFamily: F.semibold, fontSize: 13, lineHeight: 17, color: C.ink },
  labelSm: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16, color: C.inkSoft },
  tag: { fontFamily: F.bold, fontSize: 10, lineHeight: 14, letterSpacing: 0.6, color: C.inkMute },
  price: { fontFamily: F.bold, fontSize: 16, lineHeight: 20, color: C.ink },
  priceMd: { fontFamily: F.bold, fontSize: 20, lineHeight: 26, color: C.ink },
  priceLg: { fontFamily: F.bold, fontSize: 24, lineHeight: 30, color: C.ink },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { xs: 4, sm: 8, md: 12, lg: 22, xl: 28, pill: 999 } as const;

// Elevation: lift for cards and tiles (border does the work on Android, shadow adds depth), bar for sticky footers.
export const lift = {
  shadowColor: '#1F2A3A',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

export const shadow = {
  shadowColor: '#1F2A3A',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: -2 },
  elevation: 8,
} as const;
