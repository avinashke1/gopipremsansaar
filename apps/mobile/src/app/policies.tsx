import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoRow } from '@/components/InfoRow';
import { AppBar, card, Divider } from '@/components/ui';
import { POLICIES } from '@/content/policies';
import { C, S } from '@/theme';

export default function Policies() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="Policies" />
      <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: insets.bottom + S.lg }}>
        <View style={card}>
          {POLICIES.map((p, i) => (
            <View key={p.id}>
              {i > 0 && <Divider style={{ marginLeft: 56 }} />}
              <InfoRow icon={p.icon} title={p.title} to={`/policy/${p.id}`} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
