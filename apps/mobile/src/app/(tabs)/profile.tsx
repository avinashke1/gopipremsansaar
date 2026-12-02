import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { BrandMark } from '@/components/Motif';
import { Button, card, Divider, Icon, type IconName, TabHeader, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { useApp } from '@/store/app';
import { C, F, R, S } from '@/theme';

export default function Profile() {
  const user = useApp((s) => s.user);
  const orders = useApp((s) => s.orders.length);
  const addresses = useApp((s) => s.addresses.length);
  const wishes = useApp((s) => s.wishlist.length);
  const wa = useApp((s) => s.whatsappOptIn);
  const setWa = useApp((s) => s.setWhatsapp);
  const signOut = useApp((s) => s.signOut);
  const initials = user?.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="Profile" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xxl + S.xl }}>
        {user ? (
          <View style={[card, { padding: S.lg, flexDirection: 'row', alignItems: 'center', gap: S.lg }]}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="title" style={{ color: C.onPrimary, fontFamily: F.displayBold }}>
                {initials}
              </Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="title">{user.name}</Txt>
              <Txt v="bodySm">+91 {user.phone}</Txt>
              {user.email && <Txt v="bodySm">{user.email}</Txt>}
            </View>
          </View>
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

        <Group>
          <Row icon="package-variant" label="My orders" value={orders ? String(orders) : undefined} to="/orders" />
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 56 }}>
            <Icon name="translate" color={C.primary} />
            <Txt v="label" style={{ flex: 1 }}>
              Language
            </Txt>
            <Txt v="bodySm">English · हिन्दी soon</Txt>
          </View>
        </Group>

        <Group title="Support">
          <Row icon="lifebuoy" label="Help & support" to="/help" />
          <Row icon="shield-check-outline" label="Policies" to="/help" last />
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
