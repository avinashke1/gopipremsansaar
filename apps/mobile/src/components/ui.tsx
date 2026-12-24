import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { rupees } from '@/lib/pricing';
import { useT } from '@/lib/useT';
import { C, F, hindiFont, lift, type Palette, R, S, T, usePal, CLAY_DEEP } from '@/theme';

import { BrandMark, Grow, MatkiIcon, Motif, type MotifKind } from './Motif';

/** `matki` is the cart. */
export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'] | 'matki';
export const Icon = ({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) => (
  name === 'matki' ? <MatkiIcon size={size} /> : <MaterialCommunityIcons name={name} size={size} color={color} />
);

// false and null print nothing, so they don't stop a phrase from being joined
const isWords = (c: ReactNode) => c == null || typeof c === 'boolean' || typeof c === 'string' || typeof c === 'number';

/** `raw` leaves the text as it is: what a person typed, and English-only legal text. */
export function Txt({ v = 'body', style, children, raw, ...p }: TextProps & { v?: keyof typeof T; style?: StyleProp<TextStyle>; raw?: boolean }) {
  const translate = useT();
  const t = raw ? (text: string) => text : translate;
  // "{count} items" arrives as pieces: join them so the whole phrase can be looked up.
  const shown = Array.isArray(children)
    ? children.every(isWords)
      ? t(children.filter((c) => typeof c !== 'boolean').join(''))
      : children.map((c) => (typeof c === 'string' ? t(c) : c))
    : typeof children === 'string'
      ? t(children)
      : children;
  const flat: TextStyle = StyleSheet.flatten([T[v], style]) ?? {};
  return (
    <Text maxFontSizeMultiplier={1.4} textBreakStrategy={hindiFont(shown) ? 'simple' : undefined} {...p} style={[flat, hindiFont(shown, flat.fontFamily)]}>
      {shown}
      {/* Android measures Devanagari a little short and drops the last word; a trailing space is the slack. */}
      {hindiFont(shown) ? ' ' : null}
    </Text>
  );
}

type BtnKind = 'filled' | 'tonal' | 'outlined' | 'text';
const btnColors = (c: Palette): Record<BtnKind, { bg: string; fg: string; border?: string }> => ({
  filled: { bg: c.primary, fg: c.onPrimary },
  tonal: { bg: c.primaryTint, fg: c.primaryDeep },
  outlined: { bg: 'transparent', fg: c.primary, border: c.primary },
  text: { bg: 'transparent', fg: c.primary },
});

export function Button({ title, kind = 'filled', icon, loading, disabled, style, ...p }: PressableProps & { title: string; kind?: BtnKind; icon?: IconName; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const C = usePal();
  const k = btnColors(C)[kind];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      disabled={off}
      android_ripple={{ color: C.ripple }}
      style={({ pressed }) => [
        {
          minHeight: 52,
          paddingHorizontal: S.lg,
          borderRadius: R.pill,
          backgroundColor: off && kind !== 'text' && kind !== 'outlined' ? C.sunk : k.bg,
          borderWidth: k.border ? 1.5 : 0,
          borderColor: off ? C.line : k.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: S.sm,
          opacity: pressed ? 0.9 : 1,
          overflow: 'hidden',
        },
        style,
      ]}
      {...p}>
      {loading ? <ActivityIndicator color={k.fg} /> : icon ? <Icon name={icon} size={20} color={off ? C.inkMute : k.fg} /> : null}
      <Txt v="button" style={{ color: off ? C.inkMute : k.fg }}>
        {title}
      </Txt>
    </Pressable>
  );
}

export function IconButton({ name, onPress, color = C.ink, label, badge, size = 24 }: { name: IconName; onPress?: () => void; color?: string; label: string; badge?: number; size?: number }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t(label)} onPress={onPress} hitSlop={4} android_ripple={{ color: C.ripple, borderless: true, radius: 22 }} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size} color={color} />
      {!!badge && <Badge n={badge} style={{ position: 'absolute', top: 0, right: 0, ...(name === 'matki' && { backgroundColor: CLAY_DEEP }) }} />}
    </Pressable>
  );
}

export const Badge = ({ n, style }: { n: number; style?: ViewStyle }) => (
  <View style={[{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.accentInk, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }, style]}>
    <Text style={{ color: C.onPrimary, fontFamily: F.bold, fontSize: 11, lineHeight: 14 }} maxFontSizeMultiplier={1.2}>
      {n > 99 ? '99+' : n}
    </Text>
  </View>
);

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  const C = usePal();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      android_ripple={{ color: C.ripple }}
      style={{
        height: 40,
        paddingHorizontal: S.lg,
        borderRadius: R.pill,
        borderWidth: 1,
        borderColor: selected ? C.primary : C.line,
        backgroundColor: selected ? C.primary : C.card,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        overflow: 'hidden',
      }}>
      {selected ? <Icon name="check" size={16} color={C.onPrimary} /> : icon ? <Icon name={icon} size={16} color={C.inkSoft} /> : null}
      <Txt v="labelMd" numberOfLines={1} textBreakStrategy="simple" style={{ color: selected ? C.onPrimary : C.inkSoft }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Top app bar for pushed screens: back, title, optional actions. */
export function AppBar({ title, right, back = true }: { title?: string; right?: ReactNode; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const C = usePal();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: C.ground, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line }}>
      <StatusBar style="dark" />
      <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.xs }}>
        {back ? <IconButton name="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> : <View style={{ width: S.md }} />}
        <Txt v="title" numberOfLines={1} style={{ flex: 1, marginLeft: S.xs }}>
          {title}
        </Txt>
        {right}
      </View>
    </View>
  );
}

/** Header for the tab roots: large title on the ground, hairline below. */
export function TabHeader({ title, right, children }: { title: string; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const C = usePal();
  return (
    <View style={{ backgroundColor: C.ground, paddingTop: insets.top + S.sm, paddingHorizontal: S.lg, paddingBottom: S.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line }}>
      <StatusBar style="dark" />
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
        <Txt v="headline" style={{ flex: 1 }}>
          {title}
        </Txt>
        {right}
      </View>
      {children}
    </View>
  );
}

export function Price({ price, mrp, size = 'md', pct = true }: { price: number; mrp: number; size?: 'md' | 'lg'; pct?: boolean }) {
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const lg = size === 'lg';
  return (
    // One paragraph with nested spans: sibling Texts in a row clip their last word on Android.
    <Txt v={lg ? 'priceLg' : 'price'} accessibilityLabel={off > 0 ? `${rupees(price)}, MRP ${rupees(mrp)}${pct ? `, ${off}% off` : ''}` : rupees(price)}>
      {rupees(price)}
      {off > 0 && (
        <>
          {'  '}
          <Txt v="bodySm" style={{ textDecorationLine: 'line-through', color: C.inkMute }}>
            {rupees(mrp)}
          </Txt>
          {pct && <Txt v="labelSm" style={{ color: C.success }}>{`  ${off}% off`}</Txt>}
        </>
      )}
    </Txt>
  );
}

export function Field({ label, error, hint, prefix, ...p }: ComponentProps<typeof TextInput> & { label: string; error?: string | null; hint?: string; prefix?: string }) {
  const C = usePal();
  const t = useT();
  const [focus, setFocus] = useState(false);
  const box = { minHeight: 50, borderWidth: 1.5, borderColor: error ? C.danger : focus ? C.primary : C.line, borderRadius: R.md, backgroundColor: C.card };
  return (
    <View style={{ gap: 6 }}>
      <Txt v="labelSm" style={{ color: C.inkSoft }}>
        {label}
      </Txt>
      <View style={prefix ? [box, { flexDirection: 'row', alignItems: 'center' }] : undefined}>
        {prefix && (
          <Txt v="body" style={{ color: C.inkSoft, paddingLeft: S.md }}>
            {prefix}
          </Txt>
        )}
        <TextInput
          placeholderTextColor={C.inkMute}
          cursorColor={C.primary}
          selectionColor={C.primaryTint}
          maxFontSizeMultiplier={1.4}
          {...p}
          placeholder={p.placeholder && t(p.placeholder)}
          accessibilityLabel={t(label)}
          onFocus={(e) => {
            setFocus(true);
            p.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            p.onBlur?.(e);
          }}
          style={[T.body, prefix ? { flex: 1, minHeight: 50, paddingHorizontal: S.sm, paddingVertical: 10 } : { ...box, paddingHorizontal: S.md, paddingVertical: 10 }, p.style, p.placeholder ? hindiFont(t(p.placeholder), T.body.fontFamily) : null]}
        />
      </View>
      {error ? (
        <Txt v="bodySm" style={{ color: C.danger }}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt v="bodySm">{hint}</Txt>
      ) : null}
    </View>
  );
}

export function DemoTag({ text = 'DEMO', style }: { text?: string; style?: ViewStyle }) {
  const t = useT();
  return (
    <View style={[{ alignSelf: 'flex-start', borderRadius: R.xs, borderWidth: 1, borderColor: C.line, paddingHorizontal: 6, paddingVertical: 1 }, style]}>
      <Text style={[T.tag, hindiFont(t(text), T.tag.fontFamily)]} maxFontSizeMultiplier={1.2}>
        {t(text)}
      </Text>
    </View>
  );
}

export function Notice({ tone = 'info', icon = 'information-outline', iconColor, title, children }: { tone?: 'info' | 'danger' | 'warn' | 'success'; icon?: IconName; iconColor?: string; title?: string; children?: ReactNode }) {
  const map = { info: [C.infoTint, C.info], danger: [C.dangerTint, C.danger], warn: [C.accentTint, C.accentInk], success: [C.successTint, C.success] } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', gap: S.md, backgroundColor: bg, borderRadius: R.md, padding: S.md }}>
      <Icon name={icon} size={20} color={iconColor ?? fg} />
      <View style={{ flex: 1, gap: 2 }}>
        {title && (
          <Txt v="label" style={{ color: fg }}>
            {title}
          </Txt>
        )}
        <Txt v="bodySm" style={{ color: C.ink }}>
          {children}
        </Txt>
      </View>
    </View>
  );
}

export function EmptyState({ motif, art, title, body, action }: { motif?: MotifKind; art?: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: S.xxl, paddingVertical: 56, gap: S.md }}>
      <Grow height={76}>
        {art ?? (motif ? <Motif kind={motif} size={76} /> : <BrandMark size={76} />)}
      </Grow>
      <Txt v="title" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      <Txt v="body" style={{ textAlign: 'center', color: C.inkSoft }}>
        {body}
      </Txt>
      {action}
    </View>
  );
}

/** Pulsing placeholder block; still under reduced motion. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const C = usePal();
  const reduce = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!reduce) o.set(withRepeat(withTiming(0.45, { duration: 700 }), -1, true));
  }, [o, reduce]);
  const pulse = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ backgroundColor: C.sunk, borderRadius: R.sm }, style, pulse]} />;
}

/** Content loading: two product-card shaped placeholders, matching the layout that replaces them. */
export const Loading = () => (
  <View accessible accessibilityLabel="Loading" style={{ flexDirection: 'row', gap: S.md, paddingHorizontal: S.lg, paddingVertical: S.sm }}>
    {[0, 1].map((k) => (
      <View key={k} style={[card, { flex: 1, padding: S.md, gap: S.sm }]}>
        <Skeleton style={{ height: 110, borderRadius: R.md }} />
        <Skeleton style={{ height: 14, width: '85%' }} />
        <Skeleton style={{ height: 12, width: '50%' }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Skeleton style={{ height: 18, width: '40%' }} />
          <Skeleton style={{ height: 40, width: 40, borderRadius: R.md }} />
        </View>
      </View>
    ))}
  </View>
);

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const C = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: S.lg, marginTop: S.xl, marginBottom: S.sm }}>
      <Txt v="title">{title}</Txt>
      {action && (
        <Pressable android_ripple={{ color: C.ripple }} onPress={onAction} hitSlop={12} accessibilityRole="link" style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Txt v="label" style={{ color: C.primary }}>
            {action}
          </Txt>
          <Icon name="chevron-right" size={18} color={C.primary} />
        </Pressable>
      )}
    </View>
  );
}

/** White lifted surface: product cards, tiles, grouped sections. */
export const card = { backgroundColor: C.card, borderRadius: R.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, ...lift } as const;

export const Divider = ({ style }: { style?: ViewStyle }) => <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: C.line }, style]} />;
