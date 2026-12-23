// The masthead of a shop: "Gopi Prem" over the shop's name, with wishlist on the right.
import { router } from 'expo-router';
import { View } from 'react-native';

import { WORLDS } from '@/config/store';
import type { World } from '@/data/catalog';
import { S, usePal } from '@/theme';

import { IconButton, Txt } from './ui';

export function WorldHeader({ world }: { world: World }) {
  const C = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: S.lg, paddingRight: S.sm, paddingTop: S.md }}>
      <View style={{ flex: 1 }} accessible accessibilityRole="header" accessibilityLabel={WORLDS[world].name}>
        <Txt v="labelMd" style={{ color: C.inkMute }}>
          Gopi Prem
        </Txt>
        <Txt v="display" style={{ color: C.primary, fontSize: 32, lineHeight: 40 }}>
          {WORLDS[world].short}
        </Txt>
      </View>
      <IconButton name="heart-outline" label="Wishlist" color={C.ink} onPress={() => router.push('/wishlist')} />
    </View>
  );
}
