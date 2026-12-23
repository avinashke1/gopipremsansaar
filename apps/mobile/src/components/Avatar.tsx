import { Image, View } from 'react-native';

import { initials } from '@/lib/userName';
import { C, F } from '@/theme';

import { Icon, Txt } from './ui';

export function Avatar({ name, photo, size = 60 }: { name?: string; photo?: string; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (photo) return <Image source={{ uri: photo }} style={[shape, { backgroundColor: C.sunk }]} accessibilityLabel="Your photo" />;
  const letters = initials(name);
  return (
    <View style={[shape, { backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }]}>
      {letters ? (
        <Txt v="title" style={{ color: C.onPrimary, fontFamily: F.displayBold, fontSize: size * 0.32, lineHeight: size * 0.42 }}>
          {letters}
        </Txt>
      ) : (
        <Icon name="account" size={size * 0.55} color={C.onPrimary} />
      )}
    </View>
  );
}
