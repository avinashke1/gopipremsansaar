import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBar, Button, card, EmptyState, Icon, IconButton, Txt } from '@/components/ui';
import { useApp } from '@/store/app';
import { C, R, S } from '@/theme';

export default function Addresses() {
  const insets = useSafeAreaInsets();
  const addresses = useApp((s) => s.addresses);
  const def = useApp((s) => s.defaultAddressId);
  const setDefault = useApp((s) => s.setDefaultAddress);
  const remove = useApp((s) => s.removeAddress);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Saved addresses" />
      <FlatList
        data={addresses}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: S.lg, gap: S.md, paddingBottom: insets.bottom + S.lg }}
        ListEmptyComponent={<EmptyState motif="leaf" title="No saved addresses" body="Add one now and checkout will be quicker next time." />}
        ListFooterComponent={<Button title="Add new address" icon="plus" kind="tonal" style={{ marginTop: S.sm }} onPress={() => router.push('/address-new')} />}
        renderItem={({ item: a }) => {
          const isDef = a.id === def;
          return (
            <View style={{ ...card, borderWidth: isDef ? 1.5 : StyleSheet.hairlineWidth, borderColor: isDef ? C.primary : C.line, padding: S.lg, paddingRight: S.xs, flexDirection: 'row' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', gap: S.sm, alignItems: 'center' }}>
                  <Txt v="label">{a.label}</Txt>
                  {isDef && (
                    <Txt v="labelSm" style={{ color: C.primary, backgroundColor: C.primaryTint, paddingHorizontal: 6, borderRadius: R.xs }}>
                      Default
                    </Txt>
                  )}
                </View>
                <Txt v="bodySm" raw style={{ color: C.ink }}>
                  {a.name} · {a.phone}
                </Txt>
                <Txt v="bodySm" raw>
                  {a.line1}, {a.locality}, {a.city}, {a.state} {a.pin}
                </Txt>
                {!isDef && (
                  <Pressable android_ripple={{ color: C.ripple }} onPress={() => setDefault(a.id)} style={{ minHeight: 44, justifyContent: 'center' }} accessibilityRole="button">
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon name="check-circle-outline" size={18} color={C.accentInk} />
                      <Txt v="label" style={{ color: C.accentInk }}>
                        Make default
                      </Txt>
                    </View>
                  </Pressable>
                )}
              </View>
              <View>
                <IconButton name="pencil-outline" color={C.inkSoft} label={`Edit ${a.label} address`} onPress={() => router.push({ pathname: '/address-new', params: { id: a.id } })} />
                <IconButton name="trash-can-outline" color={C.inkSoft} label={`Delete ${a.label} address`} onPress={() => remove(a.id)} />
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
