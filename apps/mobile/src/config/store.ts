// Store identity and commerce settings. Admin-configurable once the backend exists.
// Anything marked null is not supplied yet and must not be invented.
export const STORE = {
  name: 'Gopi Prem Sansaar',
  tagline: 'For your body and for your Thakur ji',
  supportPhone: null as string | null,
  supportEmail: null as string | null,
  address: null as string | null,
  gstin: null as string | null,
  merchantQr: null as number | null, // require('@/assets/payments/phonepe-merchant-qr.png') when supplied

  originPin: '110001', // demo origin (New Delhi)
  pricesIncludeGst: true,
  // Demo fallback rates in paise, not carrier prices.
  shipping: { local: 4000, sameState: 6000, otherState: 9000, freeAbove: 99900 },
} as const;

export const WORLDS = {
  care: { name: 'Gopi Prem Ayurveda', short: 'Ayurveda', tagline: 'Wellness for every day' },
  jhula: { name: 'Gopi Prem Jhula', short: 'Jhula', tagline: 'Swings for your Laddu Gopal' },
  collection: { name: 'Gopi Prem Collection', short: 'Collection', tagline: 'From Braj, for your seva' },
} as const;
