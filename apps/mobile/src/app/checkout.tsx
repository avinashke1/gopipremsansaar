import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { etaText } from '@/components/Pin';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { AppBar, Button, DemoTag, Icon, type IconName, Notice, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { useApp } from '@/store/app';
import { C, R, S } from '@/theme';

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

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Checkout" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: 120 + insets.bottom }}>
        <Step n={1} title="Deliver to">
          {address ? (
            <View style={{ gap: S.sm }}>
              {addresses.map((a) => (
                <Radio key={a.id} on={a.id === address.id} onPress={() => setDefault(a.id)}>
                  <Txt v="label">
                    {a.name} · {a.label}
                  </Txt>
                  <Txt v="bodySm">
                    {a.line1}, {a.locality}, {a.city}, {a.state} {a.pin}
                  </Txt>
                  <Txt v="bodySm">{a.phone}</Txt>
                </Radio>
              ))}
              <Txt v="bodySm" style={{ color: C.raniDeep }}>
                Estimated delivery {etaText(address.pin)} · mock estimate
              </Txt>
            </View>
          ) : (
            <Txt v="bodySm">Add an address so we can check delivery and charges.</Txt>
          )}
          <Button title={address ? 'Add another address' : 'Add delivery address'} kind="tonal" icon="plus" onPress={() => router.push('/address-new')} />
        </Step>

        <Step n={2} title={`Items (${lines.reduce((a, l) => a + l.qty, 0)})`}>
          {lines.map((l) => (
            <View key={l.product.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: S.md }}>
              <Txt v="bodySm" style={{ flex: 1, color: C.ink }} numberOfLines={1}>
                {l.qty} × {l.product.name}
              </Txt>
              <Txt v="bodySm" style={{ color: C.ink, fontVariant: ['tabular-nums'] }}>
                {rupees(l.product.price * l.qty)}
              </Txt>
            </View>
          ))}
        </Step>

        <Step n={3} title="Pay with">
          <PayOption on={pay === 'phonepe'} onPress={() => setPay('phonepe')} icon="cellphone" title="PhonePe" body="UPI, cards, net banking and wallets via the PhonePe secure checkout." />
          <PayOption on={pay === 'qr'} onPress={() => setPay('qr')} icon="qrcode-scan" title="Scan & pay with UPI QR" body="Pay from any UPI app. Order is confirmed after our team verifies the payment." />
          {pay === 'qr' &&
            (STORE.merchantQr ? (
              <View style={{ alignItems: 'center', gap: S.sm }}>
                <Image source={STORE.merchantQr} style={{ width: 200, height: 200 }} accessibilityLabel="Merchant UPI QR code" />
                <Txt v="label">Pay exactly {rupees(q.total)}</Txt>
              </View>
            ) : (
              <Notice tone="gold" icon="qrcode-remove" title="QR payment not configured">
                The store’s merchant QR has not been added yet. Choose PhonePe to continue.
              </Notice>
            ))}
          {pay === 'phonepe' && (
            <Notice title="Demo payment">
              PhonePe is not connected in this preview. Placing the order creates a demo order and no money is charged.
            </Notice>
          )}
        </Step>

        <PriceSummary q={q} />
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, padding: S.md, paddingBottom: insets.bottom + S.md, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
        <View style={{ flex: 1 }}>
          <Txt v="price" style={{ fontSize: 20, lineHeight: 26 }}>
            {rupees(q.total)}
          </Txt>
          <DemoTag />
        </View>
        <Button title={pay === 'qr' ? 'I have paid' : 'Place demo order'} disabled={blocked} loading={placing} style={{ flex: 1.5 }} onPress={place} />
      </View>
    </View>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: S.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.rani, alignItems: 'center', justifyContent: 'center' }}>
          <Txt v="labelSm" style={{ color: C.onRani }}>
            {n}
          </Txt>
        </View>
        <Txt v="title">{title}</Txt>
      </View>
      <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: S.lg, gap: S.md }}>{children}</View>
    </View>
  );
}

function Radio({ on, onPress, children }: { on: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={{ flexDirection: 'row', gap: S.md, minHeight: 48 }}>
      <Icon name={on ? 'radiobox-marked' : 'radiobox-blank'} color={on ? C.rani : C.inkMute} />
      <View style={{ flex: 1, gap: 2 }}>{children}</View>
    </Pressable>
  );
}

function PayOption({ on, onPress, icon, title, body }: { on: boolean; onPress: () => void; icon: IconName; title: string; body: string }) {
  return (
    <Radio on={on} onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
        <Icon name={icon} size={18} color={C.peacock} />
        <Txt v="label">{title}</Txt>
      </View>
      <Txt v="bodySm">{body}</Txt>
    </Radio>
  );
}
