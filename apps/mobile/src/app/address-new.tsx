import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { validPhone } from '@/components/AuthShell';
import { AppBar, Button, Chip, Field, Txt } from '@/components/ui';
import { isValidPin } from '@/lib/pricing';
import { useApp } from '@/store/app';
import { C, S } from '@/theme';

const LABELS = ['Home', 'Work', 'Other'];

export default function AddressNew() {
  const insets = useSafeAreaInsets();
  const { next } = useLocalSearchParams<{ next?: string }>(); // set when arriving from sign-up
  const user = useApp((s) => s.user);
  const knownPin = useApp((s) => s.pin);
  const save = useApp((s) => s.saveAddress);
  const [f, setF] = useState({ label: 'Home', name: user?.name ?? '', phone: user?.phone ?? '', line1: '', locality: '', city: '', state: '', pin: knownPin ?? '', instructions: '' });
  const [tried, setTried] = useState(false);
  const set = (k: keyof typeof f) => (v: string) =>
    setF((o) => ({ ...o, [k]: k === 'pin' ? v.replace(/\D/g, '').slice(0, 6) : k === 'phone' ? v.replace(/\D/g, '').slice(0, 10) : v }));

  const errs: Partial<Record<keyof typeof f, string>> = {
    name: f.name.trim().length < 2 ? 'Enter the recipient’s name' : undefined,
    phone: !validPhone(f.phone) ? 'Enter a 10-digit mobile number' : undefined,
    line1: !f.line1.trim() ? 'Enter house / flat and street' : undefined,
    locality: !f.locality.trim() ? 'Enter locality or area' : undefined,
    city: !f.city.trim() ? 'Enter city' : undefined,
    state: !f.state.trim() ? 'Enter state' : undefined,
    pin: !isValidPin(f.pin) ? 'Enter a valid 6-digit PIN code' : undefined,
  };
  const e = (k: keyof typeof f) => (tried ? errs[k] : undefined);

  const submit = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    save({ id: String(Date.now()), ...f, name: f.name.trim(), instructions: f.instructions.trim() || undefined });
    if (next) router.replace(next as '/home');
    else router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppBar title={next ? 'Your delivery address' : 'New address'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: insets.bottom + S.xl }}>
        {next && <Txt v="body" style={{ color: C.inkSoft }}>Save where we should deliver, so checkout is one tap later. You can add more from Profile.</Txt>}
        <View style={{ gap: S.sm }}>
          <Txt v="labelSm" style={{ color: C.inkSoft }}>
            Save as
          </Txt>
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            {LABELS.map((l) => (
              <Chip key={l} label={l} selected={f.label === l} onPress={() => set('label')(l)} />
            ))}
          </View>
        </View>
        <Field label="Recipient name" value={f.name} onChangeText={set('name')} autoComplete="name" error={e('name')} />
        <Field label="Mobile number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={e('phone')} />
        <Field label="PIN code" value={f.pin} onChangeText={set('pin')} keyboardType="number-pad" autoComplete="postal-code" error={e('pin')} />
        <Field label="House / flat, street" value={f.line1} onChangeText={set('line1')} autoComplete="street-address" error={e('line1')} />
        <Field label="Locality / area" value={f.locality} onChangeText={set('locality')} error={e('locality')} />
        <View style={{ flexDirection: 'row', gap: S.md }}>
          <View style={{ flex: 1 }}>
            <Field label="City" value={f.city} onChangeText={set('city')} error={e('city')} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="State" value={f.state} onChangeText={set('state')} error={e('state')} />
          </View>
        </View>
        <Field label="Delivery instructions (optional)" value={f.instructions} onChangeText={set('instructions')} placeholder="Landmark, gate code, preferred time" multiline />
        <Button title="Save address" onPress={submit} />
        {next && <Button title="Skip for now" kind="text" onPress={() => router.replace(next as '/home')} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
