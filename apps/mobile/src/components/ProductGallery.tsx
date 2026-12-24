// Three swipeable photos per product. Dummy views drawn from the pack or jhula art until real photos arrive.
import { useState, type ReactNode } from 'react';
import { FlatList, Image, useWindowDimensions, View } from 'react-native';

import type { Product } from '@/data/catalog';
import { photosOf } from '@/data/photos';
import { categoryById } from '@/services/api';
import { R, S, usePal } from '@/theme';

import { Herbs } from './Herbs';
import { Jhula, type JhulaShape } from './Jhula';
import { Packshot } from './Packshot';
import { Txt } from './ui';

const VIEWS = ['Front view', 'Close-up', 'In a setting'];

export function ProductGallery({ product }: { product: Product }) {
  const C = usePal();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const height = Math.round(width * 0.84);
  const dye = categoryById(product.categoryId)?.dye ?? 'leaf';
  const shape = product.specs ? (product.form.slice(5).toLowerCase() as JhulaShape) : null;
  const photos = photosOf(product);
  const views = photos ? photos.map((_, i) => `Photo ${i + 1}`) : VIEWS;
  const art = (w: number, sway = false): ReactNode => (shape ? <Jhula shape={shape} width={w * 1.15} seat={C.primary} sway={sway} /> : <Packshot form={product.form} dye={dye} size={w} />);

  const slide = (i: number) => {
    // Whole photo, never cropped: the size chart and headdresses reach the edges.
    if (photos) return <Image source={photos[i]} style={{ width, height }} resizeMode="contain" />;
    if (i === 0) return art(width * (shape ? 0.54 : 0.56), true);
    // Zoomed onto the label or the seat.
    if (i === 1) return <View style={{ transform: [{ scale: 2 }, { translateY: shape ? -12 : -18 }] }}>{art(width * 0.56)}</View>;
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: S.sm }}>
        {art(width * (shape ? 0.4 : 0.42))}
        <Herbs width={width * 0.26} />
      </View>
    );
  };

  return (
    <View style={{ backgroundColor: C.stage, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden', paddingBottom: S.md }}>
      <FlatList
        horizontal
        pagingEnabled
        data={views}
        keyExtractor={(v) => v}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index }) => (
          <View accessible accessibilityRole="image" accessibilityLabel={photos ? `${product.name}, photo ${index + 1} of ${views.length}` : `${product.name}, sample photo ${index + 1} of ${views.length}: ${item}`} style={{ width, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {slide(index)}
          </View>
        )}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
        {views.map((v, i) => (
          <View key={v} style={{ width: i === at ? 18 : 6, height: 6, borderRadius: R.xs, backgroundColor: i === at ? C.primary : C.card }} />
        ))}
      </View>
      {!photos && (
        <Txt v="tag" style={{ position: 'absolute', top: S.sm, left: S.lg, backgroundColor: C.card, borderRadius: R.sm, paddingHorizontal: S.sm, paddingVertical: 2 }}>
          SAMPLE PHOTO
        </Txt>
      )}
    </View>
  );
}
