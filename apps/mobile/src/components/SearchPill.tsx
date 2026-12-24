import { router } from 'expo-router';
import { Pressable } from 'react-native';

import type { World } from '@/data/catalog';
import { lift, R, S, usePal } from '@/theme';

import { Icon, Txt } from './ui';
import { useT } from '@/lib/useT';

export function SearchPill({ label, world }: { label: string; world?: World }) {
  const C = usePal();
  const t = useT();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/search', params: world ? { world } : {} })}
      accessibilityRole="search"
      accessibilityLabel={t(label)}
      android_ripple={{ color: C.ripple }}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: S.md, height: 52, borderRadius: R.pill, backgroundColor: C.card, paddingHorizontal: S.lg, overflow: 'hidden' }, lift]}>
      <Icon name="magnify" color={C.inkSoft} />
      <Txt v="body" style={{ color: C.inkMute }}>
        {label}
      </Txt>
    </Pressable>
  );
}
