// All money in integer paise. The backend will recompute every quote; this mirrors it for display.

import { stateForPin } from './pinState.ts';

export type Rates = { local: number; sameState: number; otherState: number; freeAbove: number };
export type Zone = 'local' | 'sameState' | 'otherState';
export type QuoteLine = { price: number; mrp: number; qty: number; gstRate: number };

export const rupees = (paise: number) =>
  '₹' + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: paise % 100 ? 2 : 0, minimumFractionDigits: paise % 100 ? 2 : 0 });

export const isValidPin = (pin: string) => /^[1-8]\d{5}$/.test(pin);

// shortcut: "local" is the same 3-digit PIN prefix; replace with the courier's serviceability API.
// Same state decides CGST+SGST against IGST, and one state (UP: 20 to 28) spans many prefixes.
export function zoneFor(origin: string, dest: string): Zone {
  if (origin.slice(0, 3) === dest.slice(0, 3)) return 'local';
  const state = stateForPin(origin);
  if (state && state === stateForPin(dest)) return 'sameState';
  return 'otherState';
}

export const ETA: Record<Zone, [number, number]> = { local: [1, 2], sameState: [2, 4], otherState: [3, 7] };
export const ZONE_LABEL: Record<Zone, string> = { local: 'Local', sameState: 'Same state', otherState: 'Other state' };

export function shippingFor(zone: Zone, itemTotal: number, rates: Rates) {
  return itemTotal >= rates.freeAbove || itemTotal === 0 ? 0 : rates[zone];
}

export function quote(lines: QuoteLine[], opts: { origin: string; dest: string | null; inclusive: boolean; rates: Rates }) {
  let mrpTotal = 0, itemTotal = 0, taxable = 0, gst = 0;
  for (const l of lines) {
    const line = l.price * l.qty;
    mrpTotal += l.mrp * l.qty;
    itemTotal += line;
    if (opts.inclusive) {
      const t = Math.round((line * 100) / (100 + l.gstRate));
      taxable += t;
      gst += line - t;
    } else {
      taxable += line;
      gst += Math.round((line * l.gstRate) / 100);
    }
  }
  const zone = opts.dest && isValidPin(opts.dest) ? zoneFor(opts.origin, opts.dest) : null;
  const shipping = zone ? shippingFor(zone, itemTotal, opts.rates) : 0;
  const interState = zone === 'otherState';
  const cgst = interState ? 0 : Math.floor(gst / 2);
  return {
    mrpTotal,
    discount: mrpTotal - itemTotal,
    itemTotal,
    taxable,
    gst,
    cgst,
    sgst: interState ? 0 : gst - cgst,
    igst: interState ? gst : 0,
    zone,
    shipping,
    total: itemTotal + (opts.inclusive ? 0 : gst) + shipping,
    toFreeShipping: Math.max(0, opts.rates.freeAbove - itemTotal),
  };
}
