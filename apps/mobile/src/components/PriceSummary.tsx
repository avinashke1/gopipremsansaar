import { View } from 'react-native';

import { STORE } from '@/config/store';
import type { Product } from '@/data/catalog';
import { quote, rupees } from '@/lib/pricing';
import { productById } from '@/services/api';
import { C, S } from '@/theme';

import { card, Divider, Txt } from './ui';

export type Line = { product: Product; qty: number };

export const cartLines = (cart: Record<string, number>): Line[] =>
  Object.entries(cart)
    .map(([id, qty]) => ({ product: productById(id)!, qty }))
    .filter((l) => l.product);

export const quoteFor = (lines: Line[], pin: string | null) =>
  quote(
    lines.map((l) => ({ price: l.product.price, mrp: l.product.mrp, qty: l.qty, gstRate: l.product.gstRate })),
    { origin: STORE.originPin, dest: pin, inclusive: STORE.pricesIncludeGst, rates: lines.every((l) => l.product.freeShipping) ? { local: 0, sameState: 0, otherState: 0, freeAbove: 0 } : STORE.shipping },
  );

export function PriceSummary({ q }: { q: ReturnType<typeof quote> }) {
  const row = (k: string, v: string, o: { tone?: string; strong?: boolean; sub?: boolean } = {}) => (
    <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: o.sub ? S.md : 0 }}>
      <Txt v={o.strong ? 'titleSm' : 'bodySm'} style={{ color: o.strong ? C.ink : C.inkSoft }}>
        {k}
      </Txt>
      <Txt v={o.strong ? 'price' : 'bodySm'} style={{ color: o.tone ?? (o.strong ? C.ink : C.ink) }}>
        {v}
      </Txt>
    </View>
  );
  const inter = q.zone === 'otherState';
  return (
    <View style={{ ...card, padding: S.lg, gap: S.sm }}>
      <Txt v="titleSm">Price details</Txt>
      {row('Total MRP', rupees(q.mrpTotal))}
      {q.discount > 0 && row('Discount on MRP', '−' + rupees(q.discount), { tone: C.success })}
      {row('Item total', rupees(q.itemTotal))}
      {row('Taxable value', rupees(q.taxable), { sub: true })}
      {q.zone
        ? inter
          ? row('IGST', rupees(q.igst), { sub: true })
          : [row('CGST', rupees(q.cgst), { sub: true }), row('SGST', rupees(q.sgst), { sub: true })]
        : row('GST (included)', rupees(q.gst), { sub: true })}
      {row('Delivery', q.zone ? (q.shipping ? rupees(q.shipping) : 'Free') : 'Add PIN code', { tone: q.zone && !q.shipping ? C.success : undefined })}
      <Divider style={{ marginVertical: S.xs }} />
      {row('To pay', rupees(q.total), { strong: true })}
      <Txt v="bodySm" style={{ color: C.inkMute }}>
        {STORE.pricesIncludeGst ? 'Prices include GST. ' : ''}
        {q.zone ? (inter ? 'Inter-state supply: IGST applies. ' : 'Intra-state supply: CGST + SGST apply. ') : ''}
        Final amount is confirmed by our server at payment.
      </Txt>
    </View>
  );
}
