import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlockBorder, PrintField } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { Button, Txt } from '@/components/ui';
import type { Form } from '@/data/catalog';
import { useApp } from '@/store/app';
import { C, DYES, type Dye, S } from '@/theme';

type Slide = { title: string; body: string; dye: Dye; packs: [Form, Dye][] };
const SLIDES: Slide[] = [
  {
    title: 'Ayurveda, chosen with care',
    body: 'Oils, churnas, teas and daily essentials across 20 wellness ranges.',
    dye: 'leaf',
    packs: [['bottle', 'gold'], ['jar', 'leaf'], ['pouch', 'neem']],
  },
  {
    title: 'Every rupee, shown upfront',
    body: 'MRP, discount, GST and delivery charges are visible before you pay.',
    dye: 'gold',
    packs: [['box', 'gold'], ['dropper', 'madder'], ['tube', 'indigo']],
  },
  {
    title: 'Delivered to your PIN code',
    body: 'Check delivery and charges for your PIN, then follow your order to the door.',
    dye: 'indigo',
    packs: [['bar', 'bark'], ['jar', 'madder'], ['bottle', 'leaf']],
  },
];

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const list = useRef<FlatList<Slide>>(null);
  const done = useApp((s) => s.setOnboarded);
  const finish = (to: '/login' | '/home') => {
    done();
    router.replace(to);
  };
  const art = Math.min(height * 0.48, 420);

  return (
    <View style={{ flex: 1, backgroundColor: C.cotton }}>
      <FlatList<Slide>
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => {
          const d = DYES[item.dye];
          return (
            <View style={{ width }}>
              <View style={{ height: art + insets.top, backgroundColor: d.tint, justifyContent: 'flex-end', overflow: 'hidden' }}>
                <PrintField color={d.ink} gap={52} />
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: 18 }}>
                  {item.packs.map(([f, dy], k) => (
                    <View key={k} style={{ marginHorizontal: -10, marginBottom: k === 1 ? 0 : -4 }}>
                      <Packshot form={f} dye={dy} size={k === 1 ? width * 0.38 : width * 0.28} />
                    </View>
                  ))}
                </View>
                <BlockBorder color={d.ink} cut={d.tint} height={18} />
              </View>
              <View style={{ padding: S.xl, gap: S.md }}>
                <Txt v="display">{item.title}</Txt>
                <Txt v="body" style={{ color: C.inkSoft, fontSize: 17, lineHeight: 26 }}>
                  {item.body}
                </Txt>
              </View>
            </View>
          );
        }}
      />
      <View style={{ paddingHorizontal: S.xl, paddingBottom: insets.bottom + S.lg, gap: S.md }}>
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: S.sm }} accessibilityLabel={`Step ${i + 1} of ${SLIDES.length}`}>
          {SLIDES.map((_, k) => (
            <View key={k} style={{ height: 6, width: k === i ? 24 : 6, borderRadius: 3, backgroundColor: k === i ? C.leaf : C.line }} />
          ))}
        </View>
        {i < SLIDES.length - 1 ? (
          <Button title="Next" icon="arrow-right" onPress={() => list.current?.scrollToIndex({ index: i + 1 })} />
        ) : (
          <Button title="Sign in or create account" onPress={() => finish('/login')} />
        )}
        <Pressable onPress={() => finish('/home')} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button">
          <Txt v="label" style={{ color: C.leafMid }}>
            Browse as guest
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}
