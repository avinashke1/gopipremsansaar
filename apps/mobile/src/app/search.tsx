import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { Carousel, topSlides } from '@/components/Carousel';
import { ProductGrid } from '@/components/ProductGrid';
import { Chip, Divider, Icon, IconButton, Txt } from '@/components/ui';
import { suggestions } from '@/services/api';
import { useApp } from '@/store/app';
import { useT } from '@/lib/useT';
import type { World } from '@/data/catalog';
import { hindiFont, Pal, PALETTES, R, S, T } from '@/theme';

const POPULAR = {
  care: ['Ashwagandha', 'Triphala', 'Hair oil', 'Herbal tea', 'Amla', 'Neem'],
  jhula: ['Arch', 'Beam', 'Round', 'Vrindavan'],
  collection: [], // shows top products only
  all: ['Ashwagandha', 'Arch', 'Triphala', 'Beam', 'Amla'],
};

export default function Search() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const insets = useSafeAreaInsets();
  const t = useT();
  const params = useLocalSearchParams<{ q?: string; world?: World }>();
  const world = params.world;
  const C = PALETTES[world ?? 'sansaar'];
  const [text, setText] = useState(params.q ?? '');
  const [query, setQuery] = useState(params.q ?? '');
  const searches = useApp((s) => s.searches);
  const searched = useApp((s) => s.searched);
  const clear = useApp((s) => s.clearSearches);

  const run = (q: string) => {
    const t = q.trim();
    setText(t);
    setQuery(t);
    if (t) searched(t);
  };
  const typing = text.trim() !== query;
  const sugg = typing ? suggestions(text, world) : [];

  return (
    <Pal value={C}>
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <View style={{ paddingTop: insets.top, backgroundColor: C.ground, borderBottomWidth: 1, borderBottomColor: C.line }}>
        <StatusBar style="dark" />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.xs, paddingBottom: S.sm, gap: S.xs }}>
          <IconButton name="arrow-left" label="Back" onPress={() => router.back()} />
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.md, borderWidth: 1.5, borderColor: C.primary, paddingLeft: S.md, height: 48 }}>
            <Icon name="magnify" color={C.inkSoft} size={20} />
            <TextInput
              autoFocus={!params.q}
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => run(text)}
              returnKeyType="search"
              placeholder={t(world === 'jhula' ? 'Search jhulas' : world === 'care' ? 'Search by herb or concern' : world === 'collection' ? 'Search the Collection' : 'Search all shops')}
              placeholderTextColor={C.inkMute}
              cursorColor={C.primary}
              accessibilityLabel={t('Search')}
              maxFontSizeMultiplier={1.4}
              style={[T.body, { flex: 1, paddingHorizontal: S.sm, height: 48 }, hindiFont(t('Search'), T.body.fontFamily)]}
            />
            {!!text && <IconButton name="close" size={20} label="Clear search" onPress={() => { setText(''); setQuery(''); }} />}
          </View>
        </View>
      </View>

      {sugg.length > 0 ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom }}>
          {sugg.map((s, i) => (
            <View key={s.kind + s.id}>
              {i > 0 && <Divider style={{ marginLeft: 56 }} />}
              <Pressable android_ripple={{ color: C.ripple }}
                onPress={() => (s.kind === 'product' ? router.push(`/product/${s.id}`) : router.push(`/category/${s.id}`))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 52 }}
                accessibilityRole="link">
                <Icon name={s.kind === 'product' ? 'leaf' : 'view-grid-outline'} size={20} color={C.info} />
                <Txt v="body" style={{ flex: 1 }}>
                  {s.label}
                </Txt>
                <Txt v="labelSm">{s.kind === 'product' ? 'Product' : 'Range'}</Txt>
              </Pressable>
            </View>
          ))}
          <Pressable android_ripple={{ color: C.ripple }} onPress={() => run(text)} style={{ flexDirection: 'row', alignItems: 'center', gap: S.lg, paddingHorizontal: S.lg, minHeight: 52 }} accessibilityRole="button">
            <Icon name="magnify" size={20} color={C.info} />
            <Txt v="label" style={{ color: C.accentInk }}>
              See all results for “{text.trim()}”
            </Txt>
          </Pressable>
        </ScrollView>
      ) : query ? (
        <ProductGrid query={{ q: query, world }} />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: S.lg, gap: S.xl, paddingBottom: insets.bottom + S.lg }}>
          {/* The Collection shows its top products here instead of past searches. */}
          {world === 'collection' ? (
            <View style={{ marginHorizontal: -S.lg }}>
              <Carousel slides={topSlides()} />
            </View>
          ) : searches.length > 0 && (
            <View style={{ gap: S.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Txt v="titleSm">Recent searches</Txt>
                <Pressable android_ripple={{ color: C.ripple }} onPress={clear} hitSlop={12} style={{ minHeight: 48, justifyContent: 'center' }} accessibilityRole="button">
                  <Txt v="label" style={{ color: C.accentInk }}>
                    Clear
                  </Txt>
                </Pressable>
              </View>
              {searches.map((s) => (
                <Pressable android_ripple={{ color: C.ripple }} key={s} onPress={() => run(s)} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 44 }} accessibilityRole="button">
                  <Icon name="history" size={20} color={C.inkMute} />
                  <Txt v="body">{s}</Txt>
                </Pressable>
              ))}
            </View>
          )}
          {world !== 'collection' && <View style={{ gap: S.md }}>
            <Txt v="titleSm">Popular searches</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
              {POPULAR[world ?? 'all'].map((p) => (
                <Chip key={p} label={p} icon="trending-up" onPress={() => run(p)} />
              ))}
            </View>
          </View>}
        </ScrollView>
      )}
    </View>
    </Pal>
  );
}
