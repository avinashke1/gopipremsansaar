import { Redirect, router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { etaText } from '@/components/Pin';
import { ProductArt } from '@/components/ProductCard';
import { cartLines, PriceSummary, quoteFor } from '@/components/PriceSummary';
import { AppBar, card, Icon, type IconName, Notice, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { useLocale, useT } from '@/lib/useT';
import { refreshOrders } from '@/lib/actions';
import { API, api } from '@/lib/server';
import { AREA_MESSAGE, isServiceable } from '@/lib/serviceArea';
import { useApp, type Order } from '@/store/app';
import { C, R, S, shadow } from '@/theme';

const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function Checkout() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const locale = useLocale();
  const t = useT();
  const user = useApp((s) => s.user);
  const cart = useApp((s) => s.cart);
  const addresses = useApp((s) => s.addresses);
  const defaultId = useApp((s) => s.defaultAddressId);
  const setDefault = useApp((s) => s.setDefaultAddress);
  const [error, setError] = useState('');
  // The same key for retries of one cart, so a double tap can't order twice.
  const attempt = useRef({ cart: '', key: '' });
  const [placing, setPlacing] = useState(false);

  const address = addresses.find((a) => a.id === defaultId) ?? addresses[0];
  const lines = cartLines(cart);
  const q = quoteFor(lines, address?.pin ?? null);
  const served = !!address && isServiceable(address.pin);
  const blocked = !served || lines.some((l) => l.qty > l.product.stock);

  if (!user) return <Redirect href={{ pathname: '/login', params: { next: '/checkout' } }} />;
  if (!lines.length && !placing) return <Redirect href="/cart" />;

  const place = async () => {
    setPlacing(true);
    setError('');
    try {
      const items = lines.map((l) => ({ productId: l.product.id, qty: l.qty }));
      const signature = JSON.stringify([items, address!.id]);
      if (attempt.current.cart !== signature) attempt.current = { cart: signature, key: newKey() };
      let order = await api<Order>('/orders', { body: { lines: items, address, requestKey: attempt.current.key } });
      if (order.payPath) {
        await WebBrowser.openAuthSessionAsync(API + order.payPath, 'gopiprem://paid');
        order = await api<Order>(`/orders/${order.id}`);
      }
      if (order.status === 'CONFIRMED') {
        await refreshOrders().catch(() => {});
        router.replace({ pathname: '/order/[id]', params: { id: order.id, placed: '1' } });
        useApp.setState({ cart: {} });
        return;
      }
      attempt.current = { cart: '', key: '' };
      setError('The payment was not completed. Your Matki is unchanged.');
    } catch (e) {
      setError((e as Error).message);
    }
    setPlacing(false);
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
                  <Txt v="label" raw>
                    {t(a.label)} · {a.name}
                  </Txt>
                  <Txt v="bodySm" raw>
                    {a.line1}, {a.locality}, {a.city}, {a.state} {a.pin}
                  </Txt>
                  <Txt v="bodySm">+91 {a.phone}</Txt>
                </Option>
              ))}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: S.xs }}>
                <Icon name="truck-delivery-outline" size={18} color={C.primary} />
                <Txt v="labelMd" style={{ color: C.primary }}>
                  {served ? `Arrives ${etaText(address.pin, locale)}` : AREA_MESSAGE}
                </Txt>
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
            return (
              <View key={l.product.id} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                <ProductArt product={l.product} width={48} height={56} radius={R.sm} />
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

        <Section title="Payment">
          <Txt v="bodySm">UPI (PhonePe, Google Pay and others), credit and debit cards and net banking, on Razorpay’s secure page.</Txt>
          {error ? <Notice tone="warn" icon="alert-circle-outline" title={error} /> : null}
        </Section>

        <PriceSummary q={q} />
      </ScrollView>

      <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: insets.bottom + S.md, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        <Pressable
          disabled={blocked || placing}
          onPress={place}
          accessibilityRole="button"
          accessibilityState={{ disabled: blocked || placing, busy: placing }}
          accessibilityLabel={`Pay, ${rupees(q.total)}`}
          android_ripple={{ color: C.rippleOnDark }}
          style={{ minHeight: 60, borderRadius: R.pill, backgroundColor: blocked ? C.sunk : C.primary, flexDirection: 'row', alignItems: 'center', paddingLeft: S.xl, paddingRight: S.sm, overflow: 'hidden' }}>
          {placing ? <ActivityIndicator color={C.onPrimary} style={{ marginRight: S.sm }} /> : null}
          <Txt v="button" style={{ flex: 1, fontSize: 17, color: blocked ? C.inkMute : C.onPrimary }}>
            {placing ? 'Placing order' : 'Pay'}
          </Txt>
          <View style={{ backgroundColor: blocked ? C.line : C.primaryDeep, borderRadius: R.md, paddingHorizontal: S.md, paddingVertical: 6 }}>
            <Txt v="price" style={{ color: blocked ? C.inkMute : C.onPrimary }}>
              {rupees(q.total)}
            </Txt>
          </View>
        </Pressable>
        <Txt v="labelSm" style={{ textAlign: 'center', color: C.inkMute, marginTop: 6 }}>
          {!address ? 'Add a delivery address to continue' : served ? 'Secure payment by Razorpay' : AREA_MESSAGE}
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
