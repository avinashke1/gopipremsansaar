import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { rupees } from '@/lib/pricing';
import { C, F, R, S, T } from '@/theme';

import { LotusBorder, Motif, type MotifKind } from './Motif';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Icon = ({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) => (
  <MaterialCommunityIcons name={name} size={size} color={color} />
);

export function Txt({ v = 'body', style, ...p }: TextProps & { v?: keyof typeof T; style?: StyleProp<TextStyle> }) {
  return <Text maxFontSizeMultiplier={1.4} {...p} style={[T[v], style]} />;
}

type BtnKind = 'filled' | 'tonal' | 'outlined' | 'text' | 'gold';
const BTN: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
  filled: { bg: C.rani, fg: C.onRani },
  gold: { bg: C.marigold, fg: C.ink },
  tonal: { bg: C.raniTint, fg: C.rani },
  outlined: { bg: 'transparent', fg: C.rani, border: C.rani },
  text: { bg: 'transparent', fg: C.rani },
};

export function Button({ title, kind = 'filled', icon, loading, disabled, style, ...p }: PressableProps & { title: string; kind?: BtnKind; icon?: IconName; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const k = BTN[kind];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      disabled={off}
      android_ripple={{ color: C.ripple }}
      style={({ pressed }) => [
        {
          minHeight: 48,
          paddingHorizontal: S.lg,
          borderRadius: R.pill,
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
      <Txt v="button" style={{ color: off ? C.inkMute : k.fg }}>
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
  <View style={[{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.rani, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }, style]}>
    <Text style={{ color: C.onRani, fontFamily: F.bold, fontSize: 11, lineHeight: 14 }} maxFontSizeMultiplier={1.2}>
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
        borderRadius: R.pill,
        borderWidth: 1,
        borderColor: selected ? C.rani : C.line,
        backgroundColor: selected ? C.raniTint : C.card,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}>
      {selected ? <Icon name="check" size={16} color={C.rani} /> : icon ? <Icon name={icon} size={16} color={C.inkSoft} /> : null}
      <Txt v="labelMd" style={{ color: selected ? C.rani : C.inkSoft }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Top app bar for pushed screens: back, title, optional actions. */
export function AppBar({ title, right, back = true }: { title?: string; right?: ReactNode; back?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: C.ground }}>
      <StatusBar style="dark" />
      <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.xs }}>
        {back ? <IconButton name="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> : <View style={{ width: S.md }} />}
        <Txt v="title" numberOfLines={1} style={{ flex: 1, marginLeft: S.xs }}>
          {title}
        </Txt>
        {right}
      </View>
      <LotusBorder color={C.petal} cut={C.ground} height={12} style={{ marginHorizontal: S.lg, marginBottom: S.xs }} />
    </View>
  );
}

/** Green printed header used by the tab screens. */
export function TabHeader({ title, right, children }: { title: string; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.night }}>
      <View style={{ paddingTop: insets.top + S.sm, paddingHorizontal: S.lg, paddingBottom: S.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
          <Txt v="headline" style={{ color: C.onNight, flex: 1 }}>
            {title}
          </Txt>
          {right}
        </View>
        {children}
      </View>
      <LotusBorder color={C.zari} cut={C.night} height={16} />
      <View style={{ height: 4 }} />
    </View>
  );
}

export function Price({ price, mrp, size = 'md', pct = true }: { price: number; mrp: number; size?: 'md' | 'lg'; pct?: boolean }) {
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const lg = size === 'lg';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
      <Txt v={lg ? 'priceLg' : 'price'}>
        {rupees(price)}
      </Txt>
      {off > 0 && (
        <>
          <Txt v="bodySm" style={{ textDecorationLine: 'line-through', color: C.inkMute, fontVariant: ['tabular-nums'] }} accessibilityLabel={`MRP ${rupees(mrp)}`}>
            {rupees(mrp)}
          </Txt>
          {pct && (
            <Txt v="labelSm" style={{ color: C.lotus }}>
              {off}% off
            </Txt>
          )}
        </>
      )}
    </View>
  );
}

export function Field({ label, error, hint, prefix, ...p }: ComponentProps<typeof TextInput> & { label: string; error?: string | null; hint?: string; prefix?: string }) {
  const box = { minHeight: 50, borderWidth: 1.5, borderColor: error ? C.sindoor : C.line, borderRadius: R.md, backgroundColor: C.card };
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
        cursorColor={C.rani}
        selectionColor={C.petal}
        maxFontSizeMultiplier={1.4}
        {...p}
        style={[
          T.body,
          prefix ? { flex: 1, minHeight: 50, paddingHorizontal: S.sm, paddingVertical: 10 } : { ...box, paddingHorizontal: S.md, paddingVertical: 10 },
          p.style,
        ]}
        />
      </View>
      {error ? (
        <Txt v="bodySm" style={{ color: C.sindoor }}>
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
    <View style={[{ alignSelf: 'flex-start', borderRadius: R.xs, borderWidth: 1, borderColor: C.peacock, paddingHorizontal: 6, paddingVertical: 1 }, style]}>
      <Text style={T.tag} maxFontSizeMultiplier={1.2}>
        {text}
      </Text>
    </View>
  );
}

export function Notice({ tone = 'info', icon = 'information-outline', title, children }: { tone?: 'info' | 'danger' | 'warn' | 'success'; icon?: IconName; title?: string; children: ReactNode }) {
  const map = { info: [C.peacockTint, C.peacock], danger: [C.sindoorTint, C.sindoor], warn: [C.marigoldTint, C.marigoldInk], success: [C.lotusTint, C.lotus] } as const;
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

export function EmptyState({ motif = 'lotus', title, body, action }: { motif?: MotifKind; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: S.xxl, paddingVertical: 56, gap: S.md }}>
      <Motif kind={motif} size={76} color={C.rani} cut={C.ground} />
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
    <ActivityIndicator color={C.rani} size="large" />
  </View>
);

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: S.lg, marginTop: S.xl, marginBottom: S.sm }}>
      <Txt v="title">{title}</Txt>
      {action && (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
          <Txt v="label" style={{ color: C.raniDeep }}>
            {action}
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

export const Divider = ({ style }: { style?: ViewStyle }) => <View style={[{ height: 1, backgroundColor: C.line }, style]} />;

/** Page indicator for carousels and onboarding. */
export const Dots = ({ n, i, label, style }: { n: number; i: number; label: string; style?: ViewStyle }) => (
  <View accessible accessibilityLabel={label} style={[{ flexDirection: 'row', gap: 6 }, style]}>
    {Array.from({ length: n }, (_, k) => (
      <View key={k} style={{ height: 6, width: k === i ? 20 : 6, borderRadius: 3, backgroundColor: k === i ? C.rani : C.line }} />
    ))}
  </View>
);
