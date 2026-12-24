import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { MatkiProgress } from '@/components/MatkiProgress';
import { BrandMark, Grow, MorPankh, Motif } from '@/components/Motif';
import { AppBar, Button, card, DemoTag, Divider, EmptyState, Icon, Notice, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { invoiceHtml } from '@/lib/invoice';
import { saveInvoice } from '@/lib/saveInvoice';
import { rupees } from '@/lib/pricing';
import { etaText } from '@/components/Pin';
import { ProductArt } from '@/components/ProductCard';
import { mockStage, TRACKING_STAGES, useApp, useMyOrders } from '@/store/app';
import { useLocale, useT } from '@/lib/useT';
import { productById } from '@/services/api';
import { C, R, S } from '@/theme';

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const locale = useLocale();
  const t = useT();
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  const order = useMyOrders().find((o) => o.id === id);
  const whatsapp = useApp((s) => s.whatsappOptIn);
  const reorder = useApp((s) => s.reorder);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const [saving, setSaving] = useState(false);
  const [invoiceError, setInvoiceError] = useState(false);
  const [savedAs, setSavedAs] = useState('');

  if (!order) return (<View style={{ flex: 1, backgroundColor: C.ground }}><AppBar title="Order" /><EmptyState title="Order not found" body="It may belong to another account." /></View>);
  const stage = mockStage(order, now);
  const created = new Date(order.createdAt);

  const download = async () => {
    setSaving(true);
    setInvoiceError(false);
    setSavedAs('');
    const at = new Date();
    const when = (d: Date) => d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    const a = order.address;
    try {
      const html = invoiceHtml({
        store: STORE,
        number: order.number,
        placedAt: when(created),
        asOf: when(at),
        stages: TRACKING_STAGES,
        stage: mockStage(order, at.getTime()),
        payment: order.payment === 'phonepe' ? 'PhonePe (demo, not charged)' : 'UPI QR, pending verification',
        address: { name: a.name, phone: a.phone, lines: `${a.line1}, ${a.locality}, ${a.city}, ${a.state} ${a.pin}` },
        items: order.lines.map((l) => ({ name: l.name, hsn: productById(l.productId)?.hsn ?? 'not set', qty: l.qty, price: l.price, gstRate: l.gstRate })),
        total: order.total,
      });
      setSavedAs((await saveInvoice(html, order.number)) ?? '');
    } catch (e) {
      // Closing the print screen without saving also rejects; that is not a failure.
      if (!/did not complete/i.test(String(e))) setInvoiceError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title={placed ? 'Order placed' : 'Order details'} right={placed ? undefined : null} />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.xxl }}>
        {placed && (
          <Animated.View entering={FadeIn.duration(400)}>
            <View style={{ paddingVertical: S.lg, alignItems: 'center', gap: S.sm }}>
              {/* Texts stretch: a shrink-wrapped one clips its last word on Android. */}
              <View style={{ width: 148, height: 148, borderRadius: 74, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: S.sm }}>
                <View style={{ height: 96, justifyContent: 'flex-end' }}>
                  <Grow height={96} delay={200} duration={800}>
                    <BrandMark size={96} />
                  </Grow>
                </View>
                <View style={{ position: 'absolute', right: 10, bottom: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: C.success, borderWidth: 3, borderColor: C.ground, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="check" size={22} color={C.onPrimary} />
                </View>
              </View>
              <Txt v="headline" style={{ color: C.primaryDeep, textAlign: 'center', alignSelf: 'stretch' }}>
                Your order is placed
              </Txt>
              <Txt v="priceLg" style={{ textAlign: 'center', alignSelf: 'stretch' }}>
                {rupees(order.total)}
              </Txt>
              <Txt v="body" style={{ color: C.inkSoft, textAlign: 'center', alignSelf: 'stretch' }}>
                {order.number}
              </Txt>
              <DemoTag text="DEMO ORDER · NO PAYMENT TAKEN" style={{ alignSelf: 'center', borderColor: C.primary }} />
            </View>
          </Animated.View>
        )}

        <View style={{ ...card, padding: S.lg, gap: S.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={stage === TRACKING_STAGES.length - 1 ? 'package-variant-closed-check' : 'truck-fast-outline'} size={22} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="title" style={{ fontSize: 17 }}>
                {stage === TRACKING_STAGES.length - 1 ? 'Delivered' : `Arriving ${etaText(order.address.pin, locale)}`}
              </Txt>
              <Txt v="bodySm">
                {order.number} · Placed {created.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
              </Txt>
            </View>
            <DemoTag text="MOCK" />
          </View>
          <MatkiProgress progress={stage / (TRACKING_STAGES.length - 1)} />
          <Txt v="bodySm" style={{ color: C.inkMute }}>
            Courier: Demo Courier · AWB {order.number.slice(-6)}DM
          </Txt>
          <View>
          {TRACKING_STAGES.map((s, i) => {
            const done = i <= stage;
            const current = i === stage;
            const last = i === TRACKING_STAGES.length - 1;
            return (
              <View key={s} style={{ flexDirection: 'row', gap: S.md }} accessibilityLabel={`${s}: ${done ? (current ? 'current' : 'done') : 'pending'}`}>
                <View style={{ alignItems: 'center', width: 28 }}>
                  {done ? (
                    <View style={{ transform: [{ rotate: '28deg' }] }}>
                      <MorPankh size={40} />
                    </View>
                  ) : (
                    <Motif kind="seed" size={28} color={C.line} />
                  )}
                  {!last && <View style={{ width: 2, flex: 1, minHeight: 18, backgroundColor: i < stage ? C.primary : C.line }} />}
                </View>
                <View style={{ flex: 1, paddingBottom: last ? 0 : S.md, paddingTop: 3 }}>
                  <Txt v={current ? 'label' : 'body'} style={{ color: done ? C.ink : C.inkMute }}>
                    {s}
                  </Txt>
                  {current && <Txt v="bodySm">Latest update · {new Date(Math.min(now, Date.parse(order.createdAt) + stage * 120000)).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</Txt>}
                </View>
              </View>
            );
          })}
          </View>
        </View>

        <Notice icon="whatsapp" iconColor={C.whatsapp} tone={whatsapp ? 'success' : 'info'} title={whatsapp ? 'WhatsApp updates on' : 'WhatsApp updates off'}>
          {whatsapp
            ? 'You will get order updates on WhatsApp once our messaging account is connected. No message has been sent for this demo order.'
            : 'Turn on WhatsApp order updates from Profile to get confirmation and delivery messages.'}
        </Notice>

        <View style={{ ...card, padding: S.lg, gap: S.sm }}>
          <Txt v="titleSm">Items</Txt>
          {order.lines.map((l) => {
            const p = productById(l.productId);
            return (
              <View key={l.productId} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                {p && <ProductArt product={p} width={48} height={56} radius={R.sm} />}
                <View style={{ flex: 1 }}>
                  <Txt v="labelMd" numberOfLines={1}>
                    {l.name.split(', ').map(t).join(', ')}
                  </Txt>
                  <Txt v="bodySm">Qty {l.qty}</Txt>
                </View>
                <Txt v="price" style={{ fontSize: 15 }}>
                  {rupees(l.price * l.qty)}
                </Txt>
              </View>
            );
          })}
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt v="titleSm" style={{ flex: 1 }}>
              Paid
            </Txt>
            <Txt v="price" style={{ flexShrink: 0, paddingLeft: S.sm }}>
              {rupees(order.total)}
            </Txt>
          </View>
          <Txt v="bodySm">{order.payment === 'phonepe' ? 'PhonePe (demo, not charged)' : 'UPI QR · pending verification'}</Txt>
        </View>

        <View style={{ ...card, padding: S.lg, flexDirection: 'row', gap: S.md }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="map-marker" size={20} color={C.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="titleSm">Delivery address</Txt>
            <Txt raw v="bodySm" style={{ color: C.ink }}>
              {order.address.name} · +91 {order.address.phone}
            </Txt>
            <Txt raw v="bodySm">
              {order.address.line1}, {order.address.locality}, {order.address.city}, {order.address.state} {order.address.pin}
            </Txt>
          </View>
        </View>

        <View style={{ gap: S.sm }}>
          <Button title="Download invoice" icon="download" kind="outlined" loading={saving} onPress={download} />
          <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute }}>
            {invoiceError ? 'The invoice was not saved. Try again.' : savedAs ? `Saved to Downloads as ${savedAs}` : 'Saves a PDF to your Downloads folder, with the order status as of now.'}
          </Txt>
        </View>

        {placed ? (
          <Button title="Continue shopping" onPress={() => router.replace('/home')} />
        ) : (
          <View style={{ gap: S.sm }}>
            <Button
              title="Order again"
              icon="refresh"
              onPress={() => {
                reorder(order);
                router.push('/cart');
              }}
            />
            <Button title="Need help with this order?" kind="outlined" icon="lifebuoy" onPress={() => router.push('/help')} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
