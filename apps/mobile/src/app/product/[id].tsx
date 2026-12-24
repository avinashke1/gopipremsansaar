import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCatalogUpdates } from '@/lib/catalogSync';
import { AddedPop } from '@/components/AddedPop';
import { ProductGallery } from '@/components/ProductGallery';
import { Reviews } from '@/components/Reviews';
import { DeliveryEstimate } from '@/components/Pin';
import { ProductCard, QtyStepper, WishHeart } from '@/components/ProductCard';
import { AppBar, Button, Chip, DemoTag, Divider, EmptyState, Icon, IconButton, Notice, Price, SectionTitle, Txt } from '@/components/ui';
import { rupees } from '@/lib/pricing';
import { categoryById, productById, sizesOf, useProducts } from '@/services/api';
import { groupOf } from '@/data/catalog';
import { cartCount, useApp } from '@/store/app';
import { Pal, PALETTES, R, S, shadow, usePal } from '@/theme';

export default function ProductRoute() {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const { id } = useLocalSearchParams<{ id: string }>();
  // The page wears the product's own shop colours.
  return (
    <Pal value={PALETTES[productById(id)?.world ?? 'care']}>
      <ProductScreen id={id} />
    </Pal>
  );
}

function ProductScreen({ id }: { id: string }) {
  'use no memo'; // see useCatalogUpdates
  useCatalogUpdates();
  const C = usePal();
  const insets = useSafeAreaInsets();
  // Local lookup, so switching idol size does not flash a loading screen.
  const p = productById(id);
  const related = useProducts({ categoryId: p?.categoryId });
  const viewed = useApp((s) => s.viewed);
  const inCart = useApp((s) => s.cart[id] ?? 0);
  const count = useApp((s) => cartCount(s.cart));
  const setQty = useApp((s) => s.setQty);
  const [qty, setLocalQty] = useState(1);
  const [snack, setSnack] = useState(false);

  useEffect(() => {
    if (!snack) return;
    const t = setTimeout(() => setSnack(false), 3000);
    return () => clearTimeout(t);
  }, [snack]);

  useEffect(() => {
    if (p) viewed(p.id);
  }, [p, viewed]);

  const cartAction = <IconButton name="matki" label="Matki" badge={count} onPress={() => router.push('/cart')} />;
  if (!p) return (<View style={{ flex: 1, backgroundColor: C.ground }}><AppBar /><EmptyState title="Product not found" body="It may have been removed from the catalogue." /></View>);

  const cat = categoryById(p.categoryId);
  const swing = p.specs;
  const variant = p.variant;
  const out = p.stock <= 0;
  const max = Math.min(10, p.stock);
  const left = max - inCart; // how many more can be added
  const full = left <= 0;
  const adding = Math.max(1, Math.min(qty, left)); // qty can be stale after an add
  const addThen = (go?: boolean) => {
    setQty(p.id, Math.min(max, inCart + adding));
    if (go) router.push('/checkout');
    else setSnack(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <AppBar right={cartAction} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <ProductGallery key={p.id} product={p} />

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
            {!p.id.startsWith('p-') && <DemoTag />}
          </View>

          <View style={{ gap: 2 }}>
            <Price price={p.price} mrp={p.mrp} size="lg" />
            <Txt v="bodySm">
              Inclusive of all taxes{p.mrp > p.price ? ` · You save ${rupees(p.mrp - p.price)}` : ''}
            </Txt>
          </View>

          {swing && (
            <View style={{ gap: S.sm }}>
              <Txt v="titleSm">Choose by your Laddu Gopal&apos;s size</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
                {sizesOf(swing.model).map((v) => (
                  <Chip key={v.id} label={v.specs ? `No. ${v.specs.size} · up to ${v.specs.idolUpTo}` : v.pack} selected={v.id === p.id} onPress={() => router.setParams({ id: v.id })} />
                ))}
              </View>
              <Txt v="bodySm">
                No. {swing.size} fits an idol up to {swing.idolUpTo} tall. The idol is not included.
              </Txt>
            </View>
          )}

          {variant && (
            <View style={{ gap: S.sm }}>
              <Txt v="titleSm">{variant.group === 'kanthi' ? 'Choose rounds' : 'Choose a size'}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
                {sizesOf(variant.group).map((v) => (
                  <Chip key={v.id} label={v.variant?.label ?? v.pack} selected={v.id === p.id} onPress={() => router.setParams({ id: v.id })} />
                ))}
              </View>
            </View>
          )}

          <Txt v="label" style={{ color: out ? C.danger : p.stock <= 3 ? C.accentInk : C.success }}>
            {out ? 'Out of stock' : p.stock <= 3 ? `Only ${p.stock} left in stock` : 'In stock'}
          </Txt>

          {!out && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
              <Txt v="label">Quantity</Txt>
              <QtyStepper value={adding} min={1} max={Math.max(1, left)} h={44} onChange={setLocalQty} />
              {inCart > 0 && <Txt v="bodySm">{inCart} in Matki</Txt>}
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

          <DeliveryEstimate itemTotal={p.price * qty} free={p.freeShipping} />
        </View>

        <Divider style={{ marginHorizontal: S.lg }} />

        <View style={{ paddingHorizontal: S.lg }}>
          {swing ? (
            <>
              <Fold title="Size and material" open>
                <Specs
                  rows={[
                    ['Height × width', swing.dimensions],
                    ['Seat', swing.seat],
                    ['Material and finish', swing.finish],
                    ['Weight', `${(p.weightGrams / 1000).toFixed(1)} kg`],
                    ['In the box', swing.inBox],
                  ]}
                />
              </Fold>
              <Fold title="About this jhula">{`${p.shortDescription} These details are placeholders until the maker confirms them.`}</Fold>
              <Fold title="Assembly and care">{`Hang the seat on its two chains. ${swing.care}.`}</Fold>
              <Fold title="Price and tax">
                <Specs rows={[['SKU', p.sku], ['HSN code', p.hsn], ['GST rate', `${p.gstRate}%`]]} />
              </Fold>
            </>
          ) : p.world === 'collection' ? (
            <>
              <Fold title="About this product" open>{`${p.shortDescription} These details are placeholders until the supplier confirms them.`}</Fold>
              <Fold title="Product details">
                <Specs rows={[['SKU', p.sku], [variant ? 'Size' : 'Pack', p.pack], ['HSN code', p.hsn], ['GST rate', `${p.gstRate}%`]]} />
              </Fold>
            </>
          ) : (
            <>
              <Fold title="About this product" open>
                {`${p.shortDescription} Full description, approved usage and claims will be supplied by the brand after regulatory review.`}
              </Fold>
              <Fold title="Ingredients">{p.ingredients.join(', ')}</Fold>
              <Fold title="How to use">Directions for use will be printed on the pack. Follow the label or your practitioner’s advice.</Fold>
              <Fold title="Storage">Store in a cool, dry place away from direct sunlight. Keep out of reach of children.</Fold>
              <Fold title="Product details">
                <Specs
                  rows={[
                    ['SKU', p.sku],
                    ['Pack size', p.pack],
                    ['Net weight (shipping)', `${p.weightGrams} g`],
                    ['HSN code', p.hsn],
                    ['GST rate', `${p.gstRate}%`],
                    ['Manufacturer', 'To be supplied'],
                    ['Batch / expiry', 'Printed on pack'],
                  ]}
                />
              </Fold>
            </>
          )}
        </View>

        <Reviews productId={p.id} />

        <SectionTitle title={swing ? 'More swings like this' : 'More from this range'} />
        <FlatList
          data={related.data?.filter((x) => x.id !== p.id && (!groupOf(p) || groupOf(x) !== groupOf(p)))}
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
            Added to Matki
          </Txt>
          <Pressable android_ripple={{ color: C.ripple }} onPress={() => router.push('/cart')} style={{ minHeight: 48, paddingHorizontal: S.lg, justifyContent: 'center' }} accessibilityRole="button">
            <Txt v="label" style={{ color: '#FFD9A8' }}>
              View Matki
            </Txt>
          </Pressable>
        </View>
      )}
      {/* The feather rises above the buttons, not the picture: the picture is often scrolled out of sight. */}
      <View pointerEvents="none" collapsable={false} style={{ position: 'absolute', alignSelf: 'center', bottom: insets.bottom + 140, width: 104, height: 104, zIndex: 10, elevation: 30 }}>
        <AddedPop key={`pop-${p.id}`} id={p.id} size={104} />
      </View>
      <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, padding: S.lg, paddingBottom: insets.bottom + S.md, flexDirection: 'row', gap: S.md, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        {out ? (
          <Button title="Out of stock" disabled style={{ flex: 1 }} />
        ) : (
          <>
            <Button title={full ? 'Limit reached' : inCart ? 'Add more' : 'Add to Matki'} disabled={full} kind="outlined" icon="matki" style={{ flex: 1 }} onPress={() => addThen()} />
            <Button title="Buy now" style={{ flex: 1 }} onPress={() => addThen(true)} />
          </>
        )}
      </View>
    </View>
  );
}

function Specs({ rows }: { rows: [string, string][] }) {
  return rows.map(([k, v]) => (
    <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: S.md }}>
      <Txt v="bodySm">{k}</Txt>
      <Txt v="labelMd" style={{ flexShrink: 1, textAlign: 'right' }}>
        {v}
      </Txt>
    </View>
  ));
}

/** Expandable detail row with a chevron, like a product spec sheet. */
function Fold({ title, children, open: start = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const C = usePal();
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
