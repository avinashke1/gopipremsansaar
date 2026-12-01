import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBar, Divider, Icon, type IconName, Notice, Txt } from '@/components/ui';
import { STORE } from '@/config/store';
import { C, R, S } from '@/theme';

const POLICIES: [IconName, string][] = [
  ['truck-outline', 'Shipping policy'],
  ['backup-restore', 'Returns & refunds'],
  ['shield-lock-outline', 'Privacy policy'],
  ['file-document-outline', 'Terms of use'],
];

export default function Help() {
  const insets = useSafeAreaInsets();
  const contact: [IconName, string, string | null][] = [
    ['phone-outline', 'Call us', STORE.supportPhone],
    ['email-outline', 'Email', STORE.supportEmail],
    ['map-marker-outline', 'Registered address', STORE.address],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.cotton }}>
      <AppBar title="Help & policies" />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.lg }}>
        <Txt v="title">Contact {STORE.name}</Txt>
        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }}>
          {contact.map(([icon, label, value], i) => (
            <View key={label}>
              {i > 0 && <Divider style={{ marginLeft: 56 }} />}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, padding: S.lg }}>
                <Icon name={icon} color={C.leafMid} />
                <View style={{ flex: 1 }}>
                  <Txt v="label">{label}</Txt>
                  <Txt v="bodySm">{value ?? 'Not configured yet'}</Txt>
                </View>
              </View>
            </View>
          ))}
        </View>
        <Txt v="title">Policies</Txt>
        <View style={{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }}>
          {POLICIES.map(([icon, label], i) => (
            <View key={label}>
              {i > 0 && <Divider style={{ marginLeft: 56 }} />}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, padding: S.lg }}>
                <Icon name={icon} color={C.leafMid} />
                <Txt v="label" style={{ flex: 1 }}>
                  {label}
                </Txt>
                <Txt v="bodySm">Awaiting brand text</Txt>
              </View>
            </View>
          ))}
        </View>
        <Notice title="Preview build">Support contacts and policy documents are store settings. They appear here once the brand supplies them; nothing is shown in their place.</Notice>
      </ScrollView>
    </View>
  );
}
