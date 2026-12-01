import { router } from 'expo-router';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';

import { PrintField } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { IconButton, Loading, TabHeader, Txt } from '@/components/ui';
import { productCount, useCategories } from '@/services/api';
import { C, DYES, R, S, shadow } from '@/theme';

export default function Categories() {
  const { width } = useWindowDimensions();
  const cats = useCategories();
  const w = (width - S.lg * 2 - S.md) / 2;
  return (
    <View style={{ flex: 1, backgroundColor: C.cotton }}>
      <TabHeader title="All ranges" right={<IconButton name="magnify" color={C.onLeaf} label="Search" onPress={() => router.push('/search')} />} />
      {cats.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={cats.data}
          numColumns={2}
          keyExtractor={(c) => c.id}
          columnWrapperStyle={{ gap: S.md }}
          contentContainerStyle={{ padding: S.lg, gap: S.md }}
          renderItem={({ item: c }) => {
            const d = DYES[c.dye];
            return (
              <Pressable onPress={() => router.push(`/category/${c.id}`)} accessibilityRole="link" style={[{ width: w, backgroundColor: C.card, borderRadius: R.lg, overflow: 'hidden' }, shadow]}>
                <View style={{ height: 104, backgroundColor: d.tint, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                  <PrintField color={d.ink} gap={40} />
                  <Packshot form={c.form} dye={c.dye} size={70} />
                </View>
                <View style={{ padding: S.md, gap: 2 }}>
                  <Txt v="label" numberOfLines={2}>
                    {c.name}
                  </Txt>
                  <Txt v="bodySm" numberOfLines={2}>
                    {c.description}
                  </Txt>
                  <Txt v="labelSm" style={{ color: d.deep, marginTop: 4 }}>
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
