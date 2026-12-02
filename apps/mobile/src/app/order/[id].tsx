import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Grow, Motif } from '@/components/Motif';
import { AppBar, Button, card, DemoTag, Divider, EmptyState, Icon, Notice, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { etaText } from '@/components/Pin';
import { mockStage, TRACKING_STAGES, useApp } from '@/store/app';
import { categoryById, productById } from '@/services/api';
import { Packshot } from '@/components/Packshot';
import { C, DYES, R, S } from '@/theme';

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  const order = useApp((s) => s.orders.find((o) => o.id === id));
  const whatsapp = useApp((s) => s.whatsappOptIn);
  const reorder = useApp((s) => s.reorder);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  if (!order) return (<View style={{ flex: 1, backgroundColor: C.ground }}><AppBar title="Order" /><EmptyState title="Order not found" body="It may belong to another account." /></View>);
  const stage = mockStage(order, now);
  const created = new Date(order.createdAt);

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title={placed ? 'Order placed' : 'Order details'} right={placed ? undefined : null} />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.xxl }}>
        {placed && (
          <Animated.View entering={FadeIn.duration(400)}>
            <View style={{ paddingVertical: S.lg, alignItems: 'center', gap: S.sm }}>
              <View style={{ width: 148, height: 148, borderRadius: 74, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: S.sm }}>
                <View style={{ height: 96, justifyContent: 'flex-end' }}>
                  <Grow height={96} delay={200} duration={800}>
                    <Motif size={96} />
                  </Grow>
                </View>
                <View style={{ position: 'absolute', right: 10, bottom: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: C.accent, borderWidth: 3, borderColor: C.ground, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="check" size={22} color={C.onPrimary} />
                </View>
              </View>
              <Txt v="headline" style={{ color: C.primaryDeep, textAlign: 'center' }}>
                Your order is placed
              </Txt>
              <Txt v="body" style={{ color: C.inkSoft, textAlign: 'center' }}>
                {order.number} · {rupees(order.total)}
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
                {stage === TRACKING_STAGES.length - 1 ? 'Delivered' : `Arriving ${etaText(order.address.pin)}`}
              </Txt>
              <Txt v="bodySm">
                {order.number} · Placed {created.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </Txt>
            </View>
            <DemoTag text="MOCK" />
          </View>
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
                  <Motif kind={done ? 'leaf' : 'seed'} size={28} color={current ? C.accent : done ? C.primary : C.line} />
                  {!last && <View style={{ width: 2, flex: 1, minHeight: 18, backgroundColor: i < stage ? C.primary : C.line }} />}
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
            const dye = (p && categoryById(p.categoryId)?.dye) || 'leaf';
            return (
              <View key={l.productId} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                <View style={{ width: 48, height: 48, borderRadius: R.sm, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }}>
                  {p && <Packshot form={p.form} dye={dye} size={36} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Txt v="labelMd" numberOfLines={1}>
                    {l.name}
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
            <Txt v="titleSm">Paid</Txt>
            <Txt v="price">{rupees(order.total)}</Txt>
          </View>
          <Txt v="bodySm">{order.payment === 'phonepe' ? 'PhonePe (demo, not charged)' : 'UPI QR · pending verification'}</Txt>
        </View>

        <View style={{ ...card, padding: S.lg, flexDirection: 'row', gap: S.md }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="map-marker" size={20} color={C.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="titleSm">Delivery address</Txt>
            <Txt v="bodySm" style={{ color: C.ink }}>
              {order.address.name} · +91 {order.address.phone}
            </Txt>
            <Txt v="bodySm">
              {order.address.line1}, {order.address.locality}, {order.address.city}, {order.address.state} {order.address.pin}
            </Txt>
          </View>
        </View>

        <Notice tone="warn" icon="file-document-outline" title="Tax invoice">
          A GST invoice will be available to download once the store’s GSTIN and business details are configured.
        </Notice>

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
