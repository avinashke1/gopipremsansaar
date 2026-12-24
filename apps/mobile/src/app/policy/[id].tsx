import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBar, card, Notice, Txt } from '@/components/ui';
import { POLICIES } from '@/content/policies';
import { C, S } from '@/theme';

export default function PolicyScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = POLICIES.find((x) => x.id === id);
  if (!p) return <Redirect href="/policies" />;
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title={p.title} />
      <ScrollView contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.lg }}>
        {p.now.length > 0 && (
          <View style={[card, { padding: S.lg, gap: S.md }]}>
            {p.now.map(([k, v]) => (
              <View key={k} style={{ gap: 2 }}>
                <Txt v="label" raw>{k}</Txt>
                <Txt v="body" raw style={{ color: C.inkSoft }}>
                  {v}
                </Txt>
              </View>
            ))}
          </View>
        )}
        <View style={[card, { padding: S.lg, gap: S.sm }]}>
          <Txt v="titleSm">The full policy will cover</Txt>
          {p.pending.map((line) => (
            <Txt key={line} v="body" raw>
              • {line}
            </Txt>
          ))}
        </View>
        <Notice tone="warn" title="Awaiting brand text">
          This policy has not been written yet. It must be supplied before the app is released.
        </Notice>
      </ScrollView>
    </View>
  );
}
