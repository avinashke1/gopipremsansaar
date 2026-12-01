import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, S } from '@/theme';

import { LotusBorder, BrandMark } from './Motif';
import { Txt } from './ui';

export const validPhone = (p: string) => /^[6-9]\d{9}$/.test(p);

/** Shared shell for the sign-in family of screens. */
export function AuthShell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + S.xl }}>
        <View style={{ backgroundColor: C.night, paddingTop: insets.top + S.xl }}>
          <View style={{ paddingHorizontal: S.xl, paddingBottom: S.xl, gap: S.md }}>
            <BrandMark size={52} />
            <Txt v="display" style={{ color: C.onNight }}>
              {title}
            </Txt>
            <Txt v="body" style={{ color: C.onNightSoft }}>
              {sub}
            </Txt>
          </View>
          <LotusBorder color={C.zari} cut={C.night} height={16} />
          <View style={{ height: 4 }} />
        </View>
        <View style={{ padding: S.xl, gap: S.lg }}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
