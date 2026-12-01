import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { Button, Divider, Icon, type IconName, TabHeader, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { useApp } from '@/store/app';
import { C, R, S } from '@/theme';

export default function Profile() {
  const user = useApp((s) => s.user);
  const orders = useApp((s) => s.orders.length);
  const addresses = useApp((s) => s.addresses.length);
  const wa = useApp((s) => s.whatsappOptIn);
  const setWa = useApp((s) => s.setWhatsapp);
  const signOut = useApp((s) => s.signOut);

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title={user ? `Namaste, ${user.name.split(' ')[0]}` : 'Your account'}>
        <Txt v="bodySm">
          {user ? `+91 ${user.phone}${user.email ? ` · ${user.email}` : ''}` : 'Sign in to track orders and save addresses.'}
        </Txt>
      </TabHeader>
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xxl }}>
        {!user && (
          <View style={{ flexDirection: 'row', gap: S.md }}>
            <Button title="Sign in" style={{ flex: 1 }} onPress={() => router.push('/login')} />
            <Button title="Create account" kind="outlined" style={{ flex: 1 }} onPress={() => router.push('/register')} />
          </View>
        )}
        <Group>
          <Row icon="package-variant" label="My orders" value={orders ? String(orders) : undefined} to="/orders" />
          <Row icon="map-marker-outline" label="Saved addresses" value={addresses ? String(addresses) : undefined} to="/addresses" />
          <Row icon="heart-outline" label="Wishlist" to="/wishlist" />
        </Group>
        <Group>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 64 }}>
            <Icon name="whatsapp" color={C.whatsapp} />
            <View style={{ flex: 1 }}>
              <Txt v="label">WhatsApp order updates</Txt>
              <Txt v="bodySm">Confirmation, dispatch and delivery</Txt>
            </View>
            <Switch value={wa} onValueChange={setWa} trackColor={{ true: C.whatsapp, false: C.line }} thumbColor={C.card} accessibilityLabel="WhatsApp order updates" />
          </View>
          <Divider style={{ marginLeft: 56 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 56 }}>
            <Icon name="translate" color={C.inkSoft} />
            <Txt v="label" style={{ flex: 1 }}>
              Language
            </Txt>
            <Txt v="bodySm">English · हिन्दी soon</Txt>
          </View>
        </Group>
        <Group>
          <Row icon="lifebuoy" label="Help & support" to="/help" />
          <Row icon="shield-check-outline" label="Policies" to="/help" />
        </Group>
        {user && <Button title="Sign out" kind="text" icon="logout" onPress={signOut} />}
        <Txt v="bodySm" style={{ textAlign: 'center', color: C.inkMute }}>
          {STORE.name} · version {Constants.expoConfig?.version} · Preview build with demo data
        </Txt>
      </ScrollView>
    </View>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>{children}</View>;
}

function Row({ icon, label, value, to }: { icon: IconName; label: string; value?: string; to: Href }) {
  return (
    <Pressable onPress={() => router.push(to)} accessibilityRole="link" accessibilityLabel={value ? `${label}, ${value}` : label} android_ripple={{ color: C.sunk }} style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 56 }}>
      <Icon name={icon} color={C.inkSoft} />
      <Txt v="label" style={{ flex: 1 }}>
        {label}
      </Txt>
      {value && <Txt v="bodySm">{value}</Txt>}
      <Icon name="chevron-right" color={C.inkMute} />
    </Pressable>
  );
}
