// Help & support: how to do things, and how to reach the store. Policies live on their own page.
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoRow } from '@/components/InfoRow';
import { AppBar, card, Divider, Icon, Notice, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { C, S } from '@/theme';

const FAQ: [string, string][] = [
  ['How do I track my order?', 'Open Account, then My orders, and pick the order. The status there is updated by our team as your order moves.'],
  ['How do I change my delivery address?', 'Open Account, then Saved addresses. Edit an address or add a new one before you place the order.'],
  ['Which jhula size should I choose?', 'Measure your Laddu Gopal and pick the size on the product page. Each size shows the tallest idol it fits.'],
  ['Was I charged?', 'Money is taken only when you complete payment on the Razorpay page. An order in My orders shows what was paid.'],
  ['Can you advise which medicine to take?', 'No. Please ask a qualified practitioner, and follow the label.'],
];

export default function Help() {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Help & support" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.lg }}>
        <Txt v="title">Common questions</Txt>
        <View style={card}>
          {FAQ.map(([q, a], i) => (
            <View key={q}>
              {i > 0 && <Divider />}
              <Pressable onPress={() => setOpen(open === i ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: open === i }} android_ripple={{ color: C.ripple }} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.lg, minHeight: 56 }}>
                <Txt v="label" style={{ flex: 1 }}>
                  {q}
                </Txt>
                <Icon name={open === i ? 'chevron-up' : 'chevron-down'} color={C.inkMute} />
              </Pressable>
              {open === i && (
                <Txt v="body" style={{ paddingHorizontal: S.lg, paddingBottom: S.lg, color: C.inkSoft }}>
                  {a}
                </Txt>
              )}
            </View>
          ))}
        </View>
        <Txt v="title">Contact us</Txt>
        <View style={card}>
          <InfoRow icon="phone-outline" title="Call us" detail={STORE.supportPhone ?? 'Number not set up yet'} />
          <Divider style={{ marginLeft: 56 }} />
          <InfoRow icon="email-outline" title="Email" detail={STORE.supportEmail ?? 'Email not set up yet'} />
          <Divider style={{ marginLeft: 56 }} />
          <InfoRow icon="map-marker-outline" title="Registered address" detail={STORE.address ?? 'Not set up yet'} />
        </View>
        <View style={card}>
          <InfoRow icon="shield-check-outline" title="Policies" detail="Shipping, returns, privacy and terms" to="/policies" />
        </View>
        <Notice title="Preview build">Contact details appear once the brand supplies them.</Notice>
      </ScrollView>
    </View>
  );
}
