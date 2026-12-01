import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBar, Button, EmptyState, Icon, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { mockStage, TRACKING_STAGES, useApp } from '@/store/app';
import { C, R, S } from '@/theme';

export default function Orders() {
  const insets = useSafeAreaInsets();
  const orders = useApp((s) => s.orders);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="My orders" />
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: S.lg, gap: S.md, paddingBottom: insets.bottom + S.lg }}
        ListEmptyComponent={<EmptyState motif="seed" title="No orders yet" body="When you place an order it will appear here with live tracking." action={<Button title="Start shopping" kind="tonal" onPress={() => router.replace('/home')} />} />}
        renderItem={({ item: o }) => {
          const st = mockStage(o);
          const delivered = st === TRACKING_STAGES.length - 1;
          return (
            <Pressable onPress={() => router.push(`/order/${o.id}`)} accessibilityRole="link" android_ripple={{ color: C.ripple }} style={{ backgroundColor: C.card, borderRadius: R.lg, padding: S.lg, gap: S.xs, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line }}>
              {/* Fixed columns; only the status cell changes. */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Txt v="titleSm">{o.number}</Txt>
                <Icon name="chevron-right" color={C.inkMute} />
              </View>
              <Txt v="bodySm">
                {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {o.lines.reduce((a, l) => a + l.qty, 0)} items · {rupees(o.total)}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: delivered ? C.success : C.accent }} />
                <Txt v="label" style={{ color: delivered ? C.success : C.accentInk }}>
                  {TRACKING_STAGES[st]}
                </Txt>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
