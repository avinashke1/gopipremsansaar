import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Motif } from '@/components/Motif';
import { Packshot } from '@/components/Packshot';
import { DeliveryEstimate } from '@/components/Pin';
import { ProductCard, QtyStepper, WishHeart } from '@/components/ProductCard';
import { AppBar, Button, DemoTag, Divider, Dots, EmptyState, Icon, IconButton, Loading, Notice, Price, SectionTitle, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { categoryById, useProduct, useProducts } from '@/services/api';
import { cartCount, useApp } from '@/store/app';
import { C, DYES, R, S, shadow } from '@/theme';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data: p, isLoading } = useProduct(id);
  const related = useProducts({ categoryId: p?.categoryId });
  const viewed = useApp((s) => s.viewed);
  const inCart = useApp((s) => s.cart[id] ?? 0);
  const count = useApp((s) => cartCount(s.cart));
  const setQty = useApp((s) => s.setQty);
  const [qty, setLocalQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [snack, setSnack] = useState(false);

  useEffect(() => {
    if (!snack) return;
    const t = setTimeout(() => setSnack(false), 3000);
    return () => clearTimeout(t);
  }, [snack]);

  useEffect(() => {
    if (p) viewed(p.id);
  }, [p, viewed]);

  const cartAction = <IconButton name="shopping-outline" label="Cart" badge={count} onPress={() => router.push('/cart')} />;
  if (isLoading) return (<View style={{ flex: 1, backgroundColor: C.ground }}><AppBar right={cartAction} /><Loading /></View>);
  if (!p) return (<View style={{ flex: 1, backgroundColor: C.ground }}><AppBar /><EmptyState title="Product not found" body="It may have been removed from the catalogue." /></View>);

  const cat = categoryById(p.categoryId);
  const d = DYES[cat?.dye ?? 'leaf'];
  const out = p.stock <= 0;
  const max = Math.min(10, p.stock);
  const slides = ['pack', 'dye', 'ingredients'] as const;
  const addThen = (go?: boolean) => {
    setQty(p.id, Math.min(max, inCart + qty));
    if (go) router.push('/checkout');
    else setSnack(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar right={cartAction} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <FlatList
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(s) => s}
          onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <View style={{ width, height: width * 0.86, backgroundColor: d.tint, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderBottomLeftRadius: R.xl, borderBottomRightRadius: R.xl }}>
              {item === 'ingredients' ? (
                <View style={{ backgroundColor: C.card, borderRadius: R.lg, padding: S.xl, width: width * 0.72, gap: S.md, alignItems: 'center' }}>
                  <Motif size={56} />
                  <Txt v="title">Key ingredients</Txt>
                  <Txt v="body" style={{ textAlign: 'center', color: C.inkSoft }}>
                    {p.ingredients.join(' · ')}
                  </Txt>
                </View>
              ) : (
                <Packshot form={p.form} dye={cat?.dye ?? 'leaf'} size={width * 0.5} motif={item === 'dye' ? 'leaf' : 'sprig'} />
              )}
            </View>
          )}
        />
        <Dots n={slides.length} i={slide} label={`Image ${slide + 1} of ${slides.length}`} style={{ alignSelf: 'center', marginTop: S.md }} />

        <View style={{ padding: S.lg, gap: S.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: S.sm }}>
            <Txt v="headline" style={{ flex: 1 }}>
              {p.name}
            </Txt>
            <View style={{ marginTop: -8, marginRight: -12 }}>
              <WishHeart id={p.id} size={26} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, flexWrap: 'wrap' }}>
            <Txt v="bodySm">
              {p.brand} · {cat?.name} · {p.pack}
            </Txt>
            <DemoTag />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: C.accentTint, borderRadius: R.xs, paddingHorizontal: 6 }}>
              <Icon name="star" size={14} color={C.accentInk} />
              <Txt v="labelSm" style={{ color: C.accentInk }}>
                {p.rating.toFixed(1)} · {p.ratingCount} sample ratings
              </Txt>
            </View>
          </View>

          <View style={{ gap: 2 }}>
            <Price price={p.price} mrp={p.mrp} size="lg" />
            <Txt v="bodySm">
              Inclusive of all taxes · You save {rupees(p.mrp - p.price)}
            </Txt>
          </View>

          <Txt v="label" style={{ color: out ? C.danger : p.stock <= 3 ? C.accentInk : C.success }}>
            {out ? 'Out of stock' : p.stock <= 3 ? `Only ${p.stock} left in stock` : 'In stock'}
          </Txt>

          {!out && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
              <Txt v="label">Quantity</Txt>
              <QtyStepper value={qty} min={1} max={max} h={44} onChange={setLocalQty} />
              {inCart > 0 && <Txt v="bodySm">{inCart} in cart</Txt>}
            </View>
          )}

          {p.prescriptionRequired && (
            <Notice tone="danger" icon="file-document-outline" title="Prescription required">
              You will be asked to upload a valid prescription from a registered practitioner before this order is shipped.
            </Notice>
          )}
          {p.medicalSupervision && (
            <Notice tone="danger" icon="stethoscope" title="Use under medical supervision">
              Consult a qualified practitioner before use, especially if you take other medicines, are pregnant or nursing.
            </Notice>
          )}

          <DeliveryEstimate itemTotal={p.price * qty} />
        </View>

        <Divider style={{ marginHorizontal: S.lg }} />

        <View style={{ paddingHorizontal: S.lg }}>
          <Fold title="About this product" open>
            {p.shortDescription} Full description, approved usage and claims will be supplied by the brand after regulatory review.
          </Fold>
          <Fold title="Ingredients">{p.ingredients.join(', ')}</Fold>
          <Fold title="How to use">Directions for use will be printed on the pack. Follow the label or your practitioner’s advice.</Fold>
          <Fold title="Storage">Store in a cool, dry place away from direct sunlight. Keep out of reach of children.</Fold>
          <Fold title="Product details">
            {[
              ['SKU', p.sku],
              ['Pack size', p.pack],
              ['Net weight (shipping)', `${p.weightGrams} g`],
              ['HSN code', p.hsn],
              ['GST rate', `${p.gstRate}%`],
              ['Manufacturer', 'To be supplied'],
              ['Batch / expiry', 'Printed on pack'],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: S.md }}>
                <Txt v="bodySm">{k}</Txt>
                <Txt v="labelMd" style={{ flexShrink: 1, textAlign: 'right' }}>
                  {v}
                </Txt>
              </View>
            ))}
          </Fold>
        </View>

        <SectionTitle title="More from this range" />
        <FlatList
          data={related.data?.filter((x) => x.id !== p.id)}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(x) => x.id}
          contentContainerStyle={{ paddingHorizontal: S.lg, gap: S.md, paddingBottom: S.sm }}
          renderItem={({ item }) => <ProductCard product={item} width={164} />}
        />
      </ScrollView>

      {snack && (
        <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: S.lg, right: S.lg, bottom: insets.bottom + 92, backgroundColor: C.ink, borderRadius: R.md, flexDirection: 'row', alignItems: 'center', paddingLeft: S.lg, minHeight: 52 }}>
          <Txt v="body" style={{ color: C.card, flex: 1 }}>
            Added to cart
          </Txt>
          <Pressable android_ripple={{ color: C.ripple }} onPress={() => router.push('/cart')} style={{ minHeight: 48, paddingHorizontal: S.lg, justifyContent: 'center' }} accessibilityRole="button">
            <Txt v="label" style={{ color: C.accentTint }}>
              View cart
            </Txt>
          </Pressable>
        </View>
      )}
      <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, padding: S.lg, paddingBottom: insets.bottom + S.md, flexDirection: 'row', gap: S.md, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        {out ? (
          <Button title="Out of stock" disabled style={{ flex: 1 }} />
        ) : (
          <>
            <Button title={inCart ? 'Add more' : 'Add to cart'} kind="outlined" icon="shopping-outline" style={{ flex: 1 }} onPress={() => addThen()} />
            <Button title="Buy now" style={{ flex: 1 }} onPress={() => addThen(true)} />
          </>
        )}
      </View>
    </View>
  );
}

/** Expandable detail row with a chevron, like a product spec sheet. */
function Fold({ title, children, open: start = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <View style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line }}>
      <Pressable android_ripple={{ color: C.ripple }} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
        <Txt v="titleSm" style={{ flex: 1 }}>
          {title}
        </Txt>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={22} color={C.inkSoft} />
      </Pressable>
      {open && (
        <View style={{ paddingBottom: S.lg }}>
          {typeof children === 'string' ? (
            <Txt v="body" style={{ color: C.inkSoft }}>
              {children}
            </Txt>
          ) : (
            children
          )}
        </View>
      )}
    </View>
  );
}
