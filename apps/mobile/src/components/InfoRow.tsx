import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { C, S } from '@/theme';

import { Icon, type IconName, Txt } from './ui';

/** An icon row for help and policy lists; tappable when it leads somewhere. */
export function InfoRow({ icon, title, detail, to }: { icon: IconName; title: string; detail?: string; to?: Href }) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, padding: S.lg }}>
      <Icon name={icon} color={C.primary} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt v="label">{title}</Txt>
        {detail && <Txt v="bodySm">{detail}</Txt>}
      </View>
      {to && <Icon name="chevron-right" color={C.inkMute} />}
    </View>
  );
  if (!to) return body;
  return (
    <Pressable onPress={() => router.push(to)} accessibilityRole="link" android_ripple={{ color: C.ripple }}>
      {body}
    </Pressable>
  );
}
