import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { BrandMark } from '@/components/Motif';
import { Button, card, Chip, Divider, Icon, type IconName, AppBar, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';
import { realName } from '@/lib/userName';
import { mockStage, TRACKING_STAGES, useApp, useMyOrders } from '@/store/app';
import { C, R, S } from '@/theme';

export default function Profile() {
  const user = useApp((s) => s.user);
  const orders = useMyOrders();
  const addresses = useApp((s) => s.addresses.length);
  const wishes = useApp((s) => s.wishlist.length);
  const wa = useApp((s) => s.whatsappOptIn);
  const setWa = useApp((s) => s.setWhatsapp);
  const signOut = useApp((s) => s.signOut);
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Account" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xxl + S.xl }}>
        {user ? (
          <Pressable onPress={() => router.push('/account-edit')} accessibilityRole="button" accessibilityLabel="Edit profile" android_ripple={{ color: C.ripple }} style={[card, { padding: S.lg, flexDirection: 'row', alignItems: 'center', gap: S.lg, overflow: 'hidden' }]}>
            <Avatar name={user.name} photo={user.photo} gender={user.gender} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="title" raw={!!realName(user.name)}>{realName(user.name) || 'Add your name'}</Txt>
              <Txt v="bodySm">+91 {user.phone}</Txt>
              {user.email && <Txt v="bodySm" raw>{user.email}</Txt>}
            </View>
            <Icon name="pencil-outline" color={C.primary} />
          </Pressable>
        ) : (
          <View style={[card, { padding: S.lg, gap: S.lg }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
              <BrandMark size={52} />
              <View style={{ flex: 1 }}>
                <Txt v="title">Welcome to {STORE.name}</Txt>
                <Txt v="bodySm">Sign in to track orders and save addresses.</Txt>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: S.md }}>
              <Button title="Sign in" style={{ flex: 1 }} onPress={() => router.push('/login')} />
              <Button title="Create account" kind="outlined" style={{ flex: 1 }} onPress={() => router.push('/register')} />
            </View>
          </View>
        )}

        {orders.length > 0 && (
          <Group title="Latest orders">
            {orders.slice(0, 3).map((o, i) => (
              <Row key={o.id} icon="truck-fast-outline" label={`${rupees(o.total)} · ${TRACKING_STAGES[mockStage(o)]}`} to={`/order/${o.id}`} last={i === Math.min(orders.length, 3) - 1} />
            ))}
          </Group>
        )}

        <Group title="Your account">
          {user && <Row icon="account-edit-outline" label="Edit profile and photo" to="/account-edit" />}
          {user && <Row icon="credit-card-outline" label="Payment preference" value={user.payment === 'qr' ? 'UPI QR' : 'PhonePe'} to="/account-edit" />}
          <Row icon="package-variant" label="My orders" value={orders.length ? String(orders.length) : undefined} to="/orders" />
          <Row icon="map-marker-outline" label="Saved addresses" value={addresses ? String(addresses) : undefined} to="/addresses" />
          <Row icon="heart-outline" label="Wishlist" value={wishes ? String(wishes) : undefined} to="/wishlist" last />
        </Group>

        <Group title="Settings">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 68 }}>
            <Icon name="whatsapp" color={C.whatsapp} />
            <View style={{ flex: 1 }}>
              <Txt v="label">WhatsApp order updates</Txt>
              <Txt v="bodySm">Confirmation, dispatch and delivery</Txt>
            </View>
            <Switch value={wa} onValueChange={setWa} trackColor={{ true: C.whatsapp, false: C.line }} thumbColor={C.card} accessibilityLabel="WhatsApp order updates" />
          </View>
          <Divider style={{ marginLeft: 58 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingHorizontal: S.lg, minHeight: 68 }}>
            <Icon name="translate" color={C.primary} />
            <Txt v="label" style={{ flex: 1 }}>
              Language
            </Txt>
            {/* Each option is named in its own script, so it can be found in either language. */}
            <Chip label="English" selected={lang === 'en'} onPress={() => setLang('en')} />
            <Chip label="हिन्दी" selected={lang === 'hi'} onPress={() => setLang('hi')} />
          </View>
        </Group>

        <Group title="Support">
          <Row icon="lifebuoy" label="Help & support" to="/help" />
          <Row icon="shield-check-outline" label="Policies" to="/policies" last />
        </Group>

        {user && (
          <Pressable onPress={signOut} accessibilityRole="button" android_ripple={{ color: C.dangerTint }} style={[card, { flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 56, overflow: 'hidden' }]}>
            <Icon name="logout" color={C.danger} />
            <Txt v="label" style={{ color: C.danger }}>
              Sign out
            </Txt>
          </Pressable>
        )}
        <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute }}>
          {STORE.name} · version {Constants.expoConfig?.version} · Preview build with demo data
        </Txt>
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={{ gap: S.sm }}>
      {title && (
        <Txt v="labelSm" style={{ color: C.inkMute, marginLeft: S.xs }}>
          {title}
        </Txt>
      )}
      <View style={[card, { overflow: 'hidden', borderRadius: R.lg }]}>{children}</View>
    </View>
  );
}

function Row({ icon, label, value, to, last }: { icon: IconName; label: string; value?: string; to: Href; last?: boolean }) {
  return (
    <>
      <Pressable onPress={() => router.push(to)} accessibilityRole="link" accessibilityLabel={value ? `${label}, ${value}` : label} android_ripple={{ color: C.ripple }} style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 56 }}>
        <Icon name={icon} color={C.primary} />
        <Txt v="label" style={{ flex: 1 }}>
          {label}
        </Txt>
        {value && (
          <View style={{ minWidth: 24, backgroundColor: C.primaryTint, borderRadius: R.pill, paddingHorizontal: 8, alignItems: 'center' }}>
            <Txt v="labelSm" style={{ color: C.primaryDeep }}>
              {value}
            </Txt>
          </View>
        )}
        <Icon name="chevron-right" color={C.inkMute} />
      </Pressable>
      {!last && <Divider style={{ marginLeft: 58 }} />}
    </>
  );
}
