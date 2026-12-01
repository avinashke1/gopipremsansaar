import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { BlockBorder, Motif } from '@/components/Motif';
import { AppBar, Button, DemoTag, Divider, EmptyState, Notice, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { etaText } from '@/components/Pin';
import { mockStage, TRACKING_STAGES, useApp } from '@/store/app';
import { C, R, S } from '@/theme';

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  const order = useApp((s) => s.orders.find((o) => o.id === id));
  const whatsapp = useApp((s) => s.whatsappOptIn);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  if (!order) return (<View style={{ flex: 1, backgroundColor: C.cotton }}><AppBar title="Order" /><EmptyState title="Order not found" body="It may belong to another account." /></View>);
  const stage = mockStage(order, now);
  const created = new Date(order.createdAt);

  return (
    <View style={{ flex: 1, backgroundColor: C.cotton }}>
      <AppBar title={placed ? 'Order placed' : 'Order details'} right={placed ? undefined : null} />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.xxl }}>
        {placed && (
          <Animated.View entering={FadeIn.duration(400)} style={{ backgroundColor: C.leaf, borderRadius: R.lg, overflow: 'hidden' }}>
            <View style={{ padding: S.xl, alignItems: 'center', gap: S.sm }}>
              <Animated.View entering={ZoomIn.springify().damping(14)}>
                <Motif size={64} color={C.gold} cut={C.leaf} />
              </Animated.View>
              <Txt v="headline" style={{ color: C.onLeaf, textAlign: 'center' }}>
                Thank you, your order is in
              </Txt>
              <Txt v="body" style={{ color: C.onLeafSoft, textAlign: 'center' }}>
                {order.number} · {rupees(order.total)}
              </Txt>
              <DemoTag text="DEMO ORDER · NO PAYMENT TAKEN" style={{ borderColor: C.goldTint, alignSelf: 'center' }} />
            </View>
            <BlockBorder color={C.gold} cut={C.leaf} height={14} />
          </Animated.View>
        )}

        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: S.lg, gap: S.xs }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt v="titleSm">{order.number}</Txt>
            <DemoTag text="MOCK TRACKING" />
          </View>
          <Txt v="bodySm">
            Placed {created.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · Courier: Demo Courier · AWB {order.number.slice(-6)}DM
          </Txt>
          <Txt v="label" style={{ color: C.leafMid, marginTop: 4 }}>
            {stage === TRACKING_STAGES.length - 1 ? 'Delivered' : `Arriving ${etaText(order.address.pin)}`}
          </Txt>
        </View>

        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: S.lg }}>
          {TRACKING_STAGES.map((s, i) => {
            const done = i <= stage;
            const current = i === stage;
            const last = i === TRACKING_STAGES.length - 1;
            return (
              <View key={s} style={{ flexDirection: 'row', gap: S.md }} accessibilityLabel={`${s}: ${done ? (current ? 'current' : 'done') : 'pending'}`}>
                <View style={{ alignItems: 'center', width: 28 }}>
                  {done ? (
                    <Motif size={28} color={current ? C.gold : C.leafMid} cut={C.card} />
                  ) : (
                    <View style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>
                      <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: C.line }} />
                    </View>
                  )}
                  {!last && <View style={{ width: 2, flex: 1, minHeight: 18, backgroundColor: i < stage ? C.leafMid : C.line }} />}
                </View>
                <View style={{ flex: 1, paddingBottom: last ? 0 : S.md, paddingTop: 3 }}>
                  <Txt v={current ? 'label' : 'body'} style={{ color: done ? C.ink : C.inkMute }}>
                    {s}
                  </Txt>
                  {current && <Txt v="bodySm">Latest update · {new Date(Math.min(now, Date.parse(order.createdAt) + stage * 120000)).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</Txt>}
                </View>
              </View>
            );
          })}
        </View>

        <Notice icon="whatsapp" tone={whatsapp ? 'leaf' : 'indigo'} title={whatsapp ? 'WhatsApp updates on' : 'WhatsApp updates off'}>
          {whatsapp
            ? 'You will get order updates on WhatsApp once our messaging account is connected. No message has been sent for this demo order.'
            : 'Turn on WhatsApp order updates from Profile to get confirmation and delivery messages.'}
        </Notice>

        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: S.lg, gap: S.sm }}>
          <Txt v="titleSm">Items</Txt>
          {order.lines.map((l) => (
            <View key={l.productId} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: S.md }}>
              <Txt v="bodySm" style={{ flex: 1, color: C.ink }}>
                {l.qty} × {l.name}
              </Txt>
              <Txt v="bodySm" style={{ color: C.ink, fontVariant: ['tabular-nums'] }}>
                {rupees(l.price * l.qty)}
              </Txt>
            </View>
          ))}
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt v="titleSm">Paid</Txt>
            <Txt v="price">{rupees(order.total)}</Txt>
          </View>
          <Txt v="bodySm">{order.payment === 'phonepe' ? 'PhonePe (demo, not charged)' : 'UPI QR · pending verification'}</Txt>
        </View>

        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: S.lg, gap: 2 }}>
          <Txt v="titleSm">Delivery address</Txt>
          <Txt v="bodySm" style={{ color: C.ink }}>
            {order.address.name} · {order.address.phone}
          </Txt>
          <Txt v="bodySm">
            {order.address.line1}, {order.address.locality}, {order.address.city}, {order.address.state} {order.address.pin}
          </Txt>
        </View>

        <Notice tone="gold" icon="file-document-outline" title="Tax invoice">
          A GST invoice will be available to download once the store’s GSTIN and business details are configured.
        </Notice>

        {placed ? <Button title="Continue shopping" onPress={() => router.replace('/home')} /> : <Button title="Need help with this order?" kind="outlined" icon="lifebuoy" onPress={() => router.push('/help')} />}
      </ScrollView>
    </View>
  );
}
