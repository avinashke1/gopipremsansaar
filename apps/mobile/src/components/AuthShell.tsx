import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, S } from '@/theme';

import { BrandMark } from './Motif';
import { Txt } from './ui';

export const validPhone = (p: string) => /^[6-9]\d{9}$/.test(p);

/** Shared shell for the sign-in family of screens. */
export function AuthShell({ title, sub, children, step, footer }: { title: string; sub: string; children: ReactNode; step?: [number, number]; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    // Edge-to-edge Android does not resize the window for the keyboard, so pad on both platforms.
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior="padding">
      <StatusBar style="dark" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: footer ? S.xl : insets.bottom + S.xl }}>
        <View style={{ paddingTop: insets.top + S.xl, paddingHorizontal: S.xl, gap: S.md }}>
          <BrandMark size={48} />
          <Txt v="display">{title}</Txt>
          <Txt v="body" style={{ color: C.inkSoft }}>
            {sub}
          </Txt>
          {step && (
            <View accessible accessibilityLabel={`Step ${step[0]} of ${step[1]}`} style={{ flexDirection: 'row', gap: 6, marginTop: S.xs }}>
              {Array.from({ length: step[1] }, (_, i) => (
                <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step[0] ? C.accent : C.line }} />
              ))}
            </View>
          )}
        </View>
        <View style={{ padding: S.xl, gap: S.lg }}>{children}</View>
      </ScrollView>
      {footer && <View style={{ backgroundColor: C.ground, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: insets.bottom + S.md, gap: S.xs }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
