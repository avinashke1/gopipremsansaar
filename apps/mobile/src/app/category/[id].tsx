import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ProductGrid } from '@/components/ProductGrid';
import { AppBar, IconButton, Notice, Txt } from '@/components/ui';
import { categoryById, useCategory } from '@/services/api';
import { Pal, PALETTES, S } from '@/theme';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cat = useCategory(id).data;
  const sensitive = id === 'diabetes' || id === 'heart';
  const world = cat?.world ?? categoryById(id)?.world ?? 'care';
  const C = PALETTES[world];
  return (
    <Pal value={C}>
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar title={cat?.name ?? ''} right={<IconButton name="magnify" label="Search" onPress={() => router.push({ pathname: '/search', params: { world } })} />} />
      <ProductGrid
        query={{ categoryId: id, world }}
        header={
          <View style={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.xs }}>
            {cat && <Txt v="bodySm">{cat.description}</Txt>}
            {sensitive && (
              <Notice tone="danger" icon="stethoscope" title="Use under medical supervision">
                Products in this range should be used only on the advice of a qualified practitioner. Listings are under regulatory review.
              </Notice>
            )}
          </View>
        }
      />
    </View>
    </Pal>
  );
}
