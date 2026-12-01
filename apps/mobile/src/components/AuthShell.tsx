import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, S } from '@/theme';

import { LotusBorder, BrandMark } from './Motif';
import { Txt } from './ui';

export const validPhone = (p: string) => /^[6-9]\d{9}$/.test(p);

/** Shared shell for the sign-in family of screens. */
export function AuthShell({ title, sub, children, step, footer }: { title: string; sub: string; children: ReactNode; step?: [number, number]; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: footer ? S.xl : insets.bottom + S.xl }}>
        <View style={{ backgroundColor: C.night, paddingTop: insets.top + S.xl }}>
          <View style={{ paddingHorizontal: S.xl, paddingBottom: S.xl, gap: S.md }}>
            <BrandMark size={52} />
            <Txt v="display" style={{ color: C.onNight }}>
              {title}
            </Txt>
            <Txt v="body" style={{ color: C.onNightSoft }}>
              {sub}
            </Txt>
            {step && (
              <View accessible accessibilityLabel={`Step ${step[0]} of ${step[1]}`} style={{ flexDirection: 'row', gap: 6, marginTop: S.xs }}>
                {Array.from({ length: step[1] }, (_, i) => (
                  <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step[0] ? C.marigold : C.nightMid }} />
                ))}
              </View>
            )}
          </View>
          <LotusBorder color={C.zari} cut={C.night} height={16} />
          <View style={{ height: 4 }} />
        </View>
        <View style={{ padding: S.xl, gap: S.lg }}>{children}</View>
      </ScrollView>
      {footer && <View style={{ backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: insets.bottom + S.md, gap: S.xs }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
