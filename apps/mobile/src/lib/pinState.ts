// India Post PIN prefixes -> state / UT, to prefill the address form. The 3-digit entries carve exceptions out of
// their 2-digit range. Ambiguous prefixes (Bihar/Jharkhand 81x) return null so the shopper types the state.
// shortcut: prefix-level guess, no city; replace with a PIN directory API lookup when the backend has one.
const P3: Record<string, string | null> = {
  '160': 'Chandigarh', '194': 'Ladakh', '246': 'Uttarakhand', '247': 'Uttarakhand', '248': 'Uttarakhand', '249': 'Uttarakhand',
  '262': 'Uttarakhand', '263': 'Uttarakhand', '403': 'Goa', '605': null, '737': 'Sikkim', '744': 'Andaman and Nicobar Islands',
  '790': 'Arunachal Pradesh', '791': 'Arunachal Pradesh', '792': 'Arunachal Pradesh', '793': 'Meghalaya', '794': 'Meghalaya',
  '795': 'Manipur', '796': 'Mizoram', '797': 'Nagaland', '798': 'Nagaland', '799': 'Tripura',
};
const P2: [number, number, string | null][] = [
  [11, 11, 'Delhi'], [12, 13, 'Haryana'], [14, 16, 'Punjab'], [17, 17, 'Himachal Pradesh'], [18, 19, 'Jammu and Kashmir'],
  [20, 28, 'Uttar Pradesh'], [30, 34, 'Rajasthan'], [36, 39, 'Gujarat'], [40, 44, 'Maharashtra'], [45, 48, 'Madhya Pradesh'],
  [49, 49, 'Chhattisgarh'], [50, 50, 'Telangana'], [51, 53, 'Andhra Pradesh'], [56, 59, 'Karnataka'], [60, 64, 'Tamil Nadu'],
  [67, 69, 'Kerala'], [70, 74, 'West Bengal'], [75, 77, 'Odisha'], [78, 78, 'Assam'], [80, 80, 'Bihar'], [81, 81, null],
  [82, 83, 'Jharkhand'], [84, 85, 'Bihar'],
];

export function stateForPin(pin: string): string | null {
  if (!/^[1-9]\d{5}$/.test(pin)) return null;
  const p3 = pin.slice(0, 3);
  if (p3 in P3) return P3[p3];
  const p2 = Number(pin.slice(0, 2));
  return P2.find(([a, b]) => p2 >= a && p2 <= b)?.[2] ?? null;
}
