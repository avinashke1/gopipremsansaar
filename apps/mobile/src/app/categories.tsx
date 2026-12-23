import { router } from 'expo-router';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';

import { Packshot } from '@/components/Packshot';
import { AppBar, IconButton, Loading, Txt } from '@/components/ui';
import { productCount, useCategories } from '@/services/api';
import { Pal, PALETTES, R, S } from '@/theme';

const C = PALETTES.care;

export default function Categories() {
  const { width } = useWindowDimensions();
  const cats = useCategories('care');
  const w = (width - S.lg * 2 - S.md) / 2;
  return (
    <Pal value={C}>
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title="All ranges" right={<IconButton name="magnify" label="Search" onPress={() => router.push({ pathname: '/search', params: { world: 'care' } })} />} />
      {cats.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={cats.data}
          numColumns={2}
          keyExtractor={(c) => c.id}
          columnWrapperStyle={{ gap: S.md }}
          contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xxl + S.lg }}
          renderItem={({ item: c }) => {
            return (
              <Pressable
                onPress={() => router.push(`/category/${c.id}`)}
                accessibilityRole="link"
                accessibilityLabel={`${c.name}, ${productCount(c.id)} products`}
                style={({ pressed }) => ({ width: w, minHeight: 176, borderRadius: R.lg, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', padding: S.md, gap: S.sm, opacity: pressed ? 0.8 : 1 })}>
                <Packshot form={c.form} dye={c.dye} size={78} />
                <Txt v="label" numberOfLines={2} style={{ textAlign: 'center', color: C.ink }}>
                  {c.name}
                </Txt>
                <Txt v="labelSm" style={{ color: C.inkMute }}>
                  {productCount(c.id)} products
                </Txt>
              </Pressable>
            );
          }}
        />
      )}
    </View>
    </Pal>
  );
}
