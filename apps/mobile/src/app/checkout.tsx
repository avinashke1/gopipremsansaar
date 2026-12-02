import { Redirect, router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Packshot } from '@/components/Packshot';
import { etaText } from '@/components/Pin';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { AppBar, card, DemoTag, Icon, type IconName, Notice, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { categoryById } from '@/services/api';
import { useApp } from '@/store/app';
import { C, DYES, R, S, shadow } from '@/theme';

type Pay = 'phonepe' | 'qr';

export default function Checkout() {
  const insets = useSafeAreaInsets();
  const user = useApp((s) => s.user);
  const cart = useApp((s) => s.cart);
  const addresses = useApp((s) => s.addresses);
  const defaultId = useApp((s) => s.defaultAddressId);
  const setDefault = useApp((s) => s.setDefaultAddress);
  const placeOrder = useApp((s) => s.placeOrder);
  const [pay, setPay] = useState<Pay>('phonepe');
  const [placing, setPlacing] = useState(false);

  const address = addresses.find((a) => a.id === defaultId) ?? addresses[0];
  const lines = cartLines(cart);
  const q = quoteFor(lines, address?.pin ?? null);
  const blocked = !address || lines.some((l) => l.qty > l.product.stock) || (pay === 'qr' && !STORE.merchantQr);

  if (!user) return <Redirect href={{ pathname: '/login', params: { next: '/checkout' } }} />;
  if (!lines.length && !placing) return <Redirect href="/cart" />;

  const place = () => {
    setPlacing(true);
    // shortcut: order is created on-device; backend milestone moves this to POST /orders + PhonePe initiate with server-side totals.
    setTimeout(() => {
      const o = placeOrder({
        lines: lines.map((l) => ({ productId: l.product.id, name: l.product.name, qty: l.qty, price: l.product.price, mrp: l.product.mrp, gstRate: l.product.gstRate })),
        total: q.total,
        payment: pay,
        address: address!,
      });
      router.replace({ pathname: '/order/[id]', params: { id: o.id, placed: '1' } });
    }, 900);
  };
  const count = lines.reduce((a, l) => a + l.qty, 0);

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Checkout" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: 140 + insets.bottom }}>
        <Section title="Delivery address" action={address ? 'Add new' : undefined} onAction={() => router.push('/address-new')}>
          {address ? (
            <View style={{ gap: S.sm }}>
              {addresses.map((a) => (
                <Option key={a.id} on={a.id === address.id} onPress={() => setDefault(a.id)} icon={a.label === 'Work' ? 'briefcase-outline' : 'home-outline'}>
                  <Txt v="label">
                    {a.label} · {a.name}
                  </Txt>
                  <Txt v="bodySm">
                    {a.line1}, {a.locality}, {a.city}, {a.state} {a.pin}
                  </Txt>
                  <Txt v="bodySm">+91 {a.phone}</Txt>
                </Option>
              ))}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: S.xs }}>
                <Icon name="truck-delivery-outline" size={18} color={C.primary} />
                <Txt v="labelMd" style={{ color: C.primary }}>
                  Arrives {etaText(address.pin)}
                </Txt>
                <DemoTag text="MOCK ESTIMATE" />
              </View>
            </View>
          ) : (
            <Pressable android_ripple={{ color: C.ripple }} onPress={() => router.push('/address-new')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 56, borderRadius: R.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.primary, paddingHorizontal: S.lg }}>
              <Icon name="plus" color={C.primary} />
              <Txt v="label" style={{ color: C.primary }}>
                Add a delivery address
              </Txt>
            </Pressable>
          )}
        </Section>

        <Section title={`Items (${count})`}>
          {lines.map((l) => {
            const dye = categoryById(l.product.categoryId)?.dye ?? 'leaf';
            return (
              <View key={l.product.id} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                <View style={{ width: 48, height: 48, borderRadius: R.sm, backgroundColor: DYES[dye].tint, alignItems: 'center', justifyContent: 'flex-end' }}>
                  <Packshot form={l.product.form} dye={dye} size={36} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt v="labelMd" numberOfLines={1}>
                    {l.product.name}
                  </Txt>
                  <Txt v="bodySm">
                    Qty {l.qty} · {l.product.pack}
                  </Txt>
                </View>
                <Txt v="price" style={{ fontSize: 15 }}>
                  {rupees(l.product.price * l.qty)}
                </Txt>
              </View>
            );
          })}
        </Section>

        <Section title="Payment method">
          <Option on={pay === 'phonepe'} onPress={() => setPay('phonepe')} icon="cellphone">
            <Txt v="label">PhonePe</Txt>
            <Txt v="bodySm">UPI, cards, net banking and wallets via the PhonePe secure checkout.</Txt>
          </Option>
          <Option on={pay === 'qr'} onPress={() => setPay('qr')} icon="qrcode-scan">
            <Txt v="label">Scan & pay with UPI QR</Txt>
            <Txt v="bodySm">Pay from any UPI app. Order is confirmed after our team verifies the payment.</Txt>
          </Option>
          {pay === 'qr' &&
            (STORE.merchantQr ? (
              <View style={{ alignItems: 'center', gap: S.sm }}>
                <Image source={STORE.merchantQr} style={{ width: 200, height: 200 }} accessibilityLabel="Merchant UPI QR code" />
                <Txt v="label">Pay exactly {rupees(q.total)}</Txt>
              </View>
            ) : (
              <Notice tone="warn" icon="qrcode-remove" title="QR payment not configured">
                The store’s merchant QR has not been added yet. Choose PhonePe to continue.
              </Notice>
            ))}
          {pay === 'phonepe' && (
            <Notice title="Demo payment">PhonePe is not connected in this preview. Placing the order creates a demo order and no money is charged.</Notice>
          )}
        </Section>

        <PriceSummary q={q} />
      </ScrollView>

      <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: insets.bottom + S.md, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        <Pressable
          disabled={blocked || placing}
          onPress={place}
          accessibilityRole="button"
          accessibilityState={{ disabled: blocked || placing, busy: placing }}
          accessibilityLabel={`${pay === 'qr' ? 'I have paid' : 'Place demo order'}, ${rupees(q.total)}`}
          android_ripple={{ color: C.rippleOnDark }}
          style={{ minHeight: 60, borderRadius: R.lg, backgroundColor: blocked ? C.sunk : C.primary, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, paddingRight: S.sm, overflow: 'hidden' }}>
          {placing ? <ActivityIndicator color={C.onPrimary} style={{ marginRight: S.sm }} /> : null}
          <Txt v="button" style={{ flex: 1, fontSize: 17, color: blocked ? C.inkMute : C.onPrimary }}>
            {placing ? 'Placing order' : pay === 'qr' ? 'I have paid' : 'Place demo order'}
          </Txt>
          <View style={{ backgroundColor: blocked ? C.line : C.primaryDeep, borderRadius: R.md, paddingHorizontal: S.md, paddingVertical: 6 }}>
            <Txt v="price" style={{ color: blocked ? C.inkMute : C.onPrimary }}>
              {rupees(q.total)}
            </Txt>
          </View>
        </Pressable>
        <Txt v="labelSm" style={{ textAlign: 'center', color: C.inkMute, marginTop: 6 }}>
          {address ? 'Demo checkout · no money is charged' : 'Add a delivery address to continue'}
        </Txt>
      </View>
    </View>
  );
}

function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <View style={[card, { padding: S.lg, gap: S.md }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt v="title" style={{ fontSize: 17 }}>
          {title}
        </Txt>
        {action && (
          <Pressable android_ripple={{ color: C.ripple }} onPress={onAction} hitSlop={12} accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}>
            <Txt v="label" style={{ color: C.primary }}>
              {action}
            </Txt>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

/** Selectable option card: tulsi border and tint when chosen. */
function Option({ on, onPress, icon, children }: { on: boolean; onPress: () => void; icon: IconName; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      android_ripple={{ color: C.ripple }}
      style={{ flexDirection: 'row', gap: S.md, padding: S.md, borderRadius: R.md, borderWidth: on ? 1.5 : 1, borderColor: on ? C.primary : C.line, backgroundColor: on ? C.primaryTint : C.card, overflow: 'hidden' }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: on ? C.card : C.sunk, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={C.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>{children}</View>
      <Icon name={on ? 'radiobox-marked' : 'radiobox-blank'} color={on ? C.primary : C.inkMute} />
    </Pressable>
  );
}
