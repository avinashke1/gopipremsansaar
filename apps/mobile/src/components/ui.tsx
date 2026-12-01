import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { rupees } from '@/lib/pricing';
import { C, F, R, S, T } from '@/theme';

import { BlockBorder, Motif, type MotifKind } from './Motif';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Icon = ({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) => (
  <MaterialCommunityIcons name={name} size={size} color={color} />
);

export function Txt({ v = 'body', style, ...p }: TextProps & { v?: keyof typeof T; style?: StyleProp<TextStyle> }) {
  return <Text maxFontSizeMultiplier={1.4} {...p} style={[T[v], style]} />;
}

type BtnKind = 'filled' | 'tonal' | 'outlined' | 'text' | 'gold';
const BTN: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
  filled: { bg: C.leaf, fg: C.onLeaf },
  gold: { bg: C.gold, fg: '#FFFDF7' },
  tonal: { bg: C.leafTint, fg: C.leaf },
  outlined: { bg: 'transparent', fg: C.leaf, border: C.leaf },
  text: { bg: 'transparent', fg: C.leaf },
};

export function Button({ title, kind = 'filled', icon, loading, disabled, style, ...p }: PressableProps & { title: string; kind?: BtnKind; icon?: IconName; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const k = BTN[kind];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      disabled={off}
      android_ripple={{ color: 'rgba(0,0,0,0.08)' }}
      style={({ pressed }) => [
        {
          minHeight: 48,
          paddingHorizontal: S.lg,
          borderRadius: R.md,
          backgroundColor: off && kind !== 'text' && kind !== 'outlined' ? C.sunk : k.bg,
          borderWidth: k.border ? 1.5 : 0,
          borderColor: off ? C.line : k.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: S.sm,
          opacity: pressed ? 0.88 : 1,
          overflow: 'hidden',
        },
        style,
      ]}
      {...p}>
      {loading ? <ActivityIndicator color={k.fg} /> : icon ? <Icon name={icon} size={20} color={off ? C.inkMute : k.fg} /> : null}
      <Txt v="label" style={{ color: off ? C.inkMute : k.fg, fontSize: 15 }}>
        {title}
      </Txt>
    </Pressable>
  );
}

export function IconButton({ name, onPress, color = C.ink, label, badge, size = 24 }: { name: IconName; onPress?: () => void; color?: string; label: string; badge?: number; size?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size} color={color} />
      {!!badge && <Badge n={badge} style={{ position: 'absolute', top: 6, right: 4 }} />}
    </Pressable>
  );
}

export const Badge = ({ n, style }: { n: number; style?: ViewStyle }) => (
  <View style={[{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.madder, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }, style]}>
    <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 11, lineHeight: 14 }} maxFontSizeMultiplier={1.2}>
      {n > 99 ? '99+' : n}
    </Text>
  </View>
);

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={{
        height: 36,
        paddingHorizontal: S.md,
        borderRadius: R.sm,
        borderWidth: 1,
        borderColor: selected ? C.leaf : C.line,
        backgroundColor: selected ? C.leafTint : C.card,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}>
      {selected ? <Icon name="check" size={16} color={C.leaf} /> : icon ? <Icon name={icon} size={16} color={C.inkSoft} /> : null}
      <Txt v="labelSm" style={{ color: selected ? C.leaf : C.inkSoft, fontSize: 13 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Top app bar for pushed screens: back, title, optional actions. */
export function AppBar({ title, right, back = true }: { title?: string; right?: ReactNode; back?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: C.cotton }}>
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

/** Green printed header used by the tab screens. */
export function TabHeader({ title, right, children }: { title: string; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.leaf }}>
      <View style={{ paddingTop: insets.top + S.sm, paddingHorizontal: S.lg, paddingBottom: S.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
          <Txt v="headline" style={{ color: C.onLeaf, flex: 1 }}>
            {title}
          </Txt>
          {right}
        </View>
        {children}
      </View>
      <BlockBorder color={C.gold} cut={C.leaf} height={16} />
      <View style={{ height: 4 }} />
    </View>
  );
}

export function Price({ price, mrp, size = 'md' }: { price: number; mrp: number; size?: 'md' | 'lg' }) {
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const lg = size === 'lg';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
      <Txt v="price" style={lg && { fontSize: 24, lineHeight: 30 }}>
        {rupees(price)}
      </Txt>
      {off > 0 && (
        <>
          <Txt v="bodySm" style={{ textDecorationLine: 'line-through', color: C.inkMute, fontVariant: ['tabular-nums'] }} accessibilityLabel={`MRP ${rupees(mrp)}`}>
            {rupees(mrp)}
          </Txt>
          <Txt v="labelSm" style={{ color: C.madder }}>
            {off}% off
          </Txt>
        </>
      )}
    </View>
  );
}

export function Field({ label, error, hint, ...p }: ComponentProps<typeof TextInput> & { label: string; error?: string | null; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt v="labelSm" style={{ color: C.inkSoft }}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={C.inkMute}
        cursorColor={C.leaf}
        selectionColor={C.leafMid}
        maxFontSizeMultiplier={1.4}
        {...p}
        style={[
          T.body,
          { minHeight: 50, borderWidth: 1.5, borderColor: error ? C.madder : C.line, borderRadius: R.md, backgroundColor: C.card, paddingHorizontal: S.md, paddingVertical: 10 },
          p.style,
        ]}
      />
      {error ? (
        <Txt v="bodySm" style={{ color: C.madder }}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt v="bodySm">{hint}</Txt>
      ) : null}
    </View>
  );
}

export function DemoTag({ text = 'DEMO', style }: { text?: string; style?: ViewStyle }) {
  return (
    <View style={[{ alignSelf: 'flex-start', borderRadius: 4, borderWidth: 1, borderColor: C.indigo, paddingHorizontal: 6, paddingVertical: 1 }, style]}>
      <Text style={{ fontFamily: F.bold, fontSize: 10, lineHeight: 14, letterSpacing: 0.6, color: C.indigo }} maxFontSizeMultiplier={1.2}>
        {text}
      </Text>
    </View>
  );
}

export function Notice({ tone = 'indigo', icon = 'information-outline', title, children }: { tone?: 'indigo' | 'madder' | 'gold' | 'leaf'; icon?: IconName; title?: string; children: ReactNode }) {
  const map = { indigo: [C.indigoTint, C.indigo], madder: [C.madderTint, C.madder], gold: [C.goldTint, C.goldInk], leaf: [C.leafTint, C.leaf] } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', gap: S.md, backgroundColor: bg, borderRadius: R.md, padding: S.md }}>
      <Icon name={icon} size={20} color={fg} />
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

export function EmptyState({ motif = 'buti', title, body, action }: { motif?: MotifKind; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: S.xxl, paddingVertical: 56, gap: S.md }}>
      <Motif kind={motif} size={72} color={C.gold} cut={C.cotton} />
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

export const Loading = () => (
  <View style={{ padding: 48, alignItems: 'center' }}>
    <ActivityIndicator color={C.leaf} size="large" />
  </View>
);

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: S.lg, marginTop: S.xl, marginBottom: S.sm }}>
      <Txt v="title">{title}</Txt>
      {action && (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
          <Txt v="label" style={{ color: C.leafMid }}>
            {action}
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

export const Divider = ({ style }: { style?: ViewStyle }) => <View style={[{ height: 1, backgroundColor: C.line }, style]} />;
