import { router } from 'expo-router';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';

import { Packshot } from '@/components/Packshot';
import { IconButton, Loading, TabHeader, Txt } from '@/components/ui';
import { productCount, useCategories } from '@/services/api';
import { C, DYES, R, S } from '@/theme';

export default function Categories() {
  const { width } = useWindowDimensions();
  const cats = useCategories();
  const w = (width - S.lg * 2 - S.md) / 2;
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <TabHeader title="All ranges" right={<IconButton name="magnify" label="Search" onPress={() => router.push('/search')} />} />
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
            const d = DYES[c.dye];
            return (
              <Pressable
                onPress={() => router.push(`/category/${c.id}`)}
                accessibilityRole="link"
                accessibilityLabel={`${c.name}, ${productCount(c.id)} products`}
                style={({ pressed }) => ({ width: w, minHeight: 176, borderRadius: R.lg, backgroundColor: d.tint, borderWidth: 1, borderColor: d.ink + '40', alignItems: 'center', padding: S.md, gap: S.sm, opacity: pressed ? 0.8 : 1 })}>
                <Packshot form={c.form} dye={c.dye} size={78} />
                <Txt v="label" numberOfLines={2} style={{ textAlign: 'center', color: d.deep }}>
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
  );
}
