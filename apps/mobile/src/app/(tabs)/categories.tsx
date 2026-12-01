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
          contentContainerStyle={{ padding: S.lg, gap: S.lg }}
          renderItem={({ item: c }) => {
            const d = DYES[c.dye];
            return (
              <Pressable onPress={() => router.push(`/category/${c.id}`)} accessibilityRole="link" style={({ pressed }) => ({ width: w, opacity: pressed ? 0.85 : 1 })}>
                <View style={{ height: 112, borderRadius: R.lg, backgroundColor: d.tint, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                  <Packshot form={c.form} dye={c.dye} size={72} />
                </View>
                <View style={{ paddingTop: S.sm, gap: 2 }}>
                  <Txt v="label" numberOfLines={2}>
                    {c.name}
                  </Txt>
                  <Txt v="bodySm" numberOfLines={2}>
                    {c.description}
                  </Txt>
                  <Txt v="labelSm" style={{ color: C.inkMute, marginTop: 2 }}>
                    {productCount(c.id)} products
                  </Txt>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
