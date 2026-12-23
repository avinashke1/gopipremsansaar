// Link out to the owner's seva initiative in Vrindavan.
import { Linking, Pressable, View } from 'react-native';

import { C, R, S } from '@/theme';

import { Icon, Txt } from './ui';

export const SEVA_URL = 'https://gopipremsevamandal.org';

export function SevaCard() {
  return (
    <Pressable
      onPress={() => Linking.openURL(SEVA_URL).catch(() => {})}
      accessibilityRole="link"
      accessibilityLabel="Gopi Prem Seva Mandal. Help others in Vrindavan. Opens the website."
      android_ripple={{ color: C.ripple }}
      style={{ marginHorizontal: S.lg, marginTop: S.xl, borderRadius: R.xl, backgroundColor: '#FFF4DC', borderWidth: 1, borderColor: '#F0DCA8', padding: S.xl, gap: S.sm, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
        <Icon name="hand-heart" size={28} color="#9A5A14" />
        <Txt v="label" style={{ color: '#7A470E', flex: 1 }}>
          Seva in Vrindavan
        </Txt>
      </View>
      <Txt v="headline" style={{ color: '#4A2B08' }}>
        Gopi Prem Seva Mandal
      </Txt>
      <Txt v="body" style={{ color: '#6B4A22' }}>
        Lend a hand to people, Gau Mata and saints in our Vrindavan.
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: S.xs }}>
        <Txt v="label" style={{ color: '#7A470E' }}>
          Visit gopipremsevamandal.org
        </Txt>
        <Icon name="open-in-new" size={18} color="#7A470E" />
      </View>
    </Pressable>
  );
}
