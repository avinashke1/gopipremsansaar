import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, type TextInputInstance, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthShell, validPhone } from '@/components/AuthShell';
import { AppBar, Button, Chip, Field, Txt } from '@/components/ui';
import { findAddress, type Found } from '@/lib/location';
import { stateForPin } from '@/lib/pinState';
import { AREA_MESSAGE, isServiceable } from '@/lib/serviceArea';
import { realName } from '@/lib/userName';
import { isValidPin } from '@/lib/pricing';
import { useApp } from '@/store/app';
import { C, R, S, shadow } from '@/theme';

const LABELS = ['Home', 'Work', 'Other'];

export default function AddressNew() {
  const insets = useSafeAreaInsets();
  // next: set when arriving from sign-up; id: set when editing a saved address
  const { next, id } = useLocalSearchParams<{ next?: string; id?: string }>();
  const old = useApp((s) => s.addresses.find((a) => a.id === id));
  const user = useApp((s) => s.user);
  const knownPin = useApp((s) => s.pin);
  const save = useApp((s) => s.saveAddress);
  const [f, setF] = useState({
    label: old?.label ?? 'Home',
    name: old ? realName(old.name) : realName(user?.name),
    phone: old?.phone ?? user?.phone ?? '',
    line1: old?.line1 ?? '',
    locality: old?.locality ?? '',
    city: old?.city ?? '',
    state: old?.state ?? '',
    pin: old?.pin ?? knownPin ?? '',
    instructions: old?.instructions ?? '',
  });
  const [tried, setTried] = useState(false);
  // A new form starts by looking the address up.
  const [locating, setLocating] = useState<'busy' | 'failed' | undefined>(old ? undefined : 'busy');
  // Fills only what is still empty, so it never overwrites typing.
  const filled = (found: Found | null) => {
    setLocating(found ? undefined : 'failed');
    if (found) setF((o) => ({ ...o, line1: o.line1 || found.line1, locality: o.locality || found.locality, city: o.city || found.city, state: o.state || found.state, pin: o.pin || found.pin }));
  };
  const locate = () => {
    setLocating('busy');
    findAddress().then(filled);
  };
  const isNew = !old;
  useEffect(() => {
    if (isNew) findAddress().then(filled);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when a new form opens
  }, []);
  // Keyboard "next" walks the form in order, so the keyboard never has to be closed between fields.
  const pinR = useRef<TextInputInstance>(null);
  const line1R = useRef<TextInputInstance>(null);
  const localityR = useRef<TextInputInstance>(null);
  const cityR = useRef<TextInputInstance>(null);
  const stateR = useRef<TextInputInstance>(null);
  const nameR = useRef<TextInputInstance>(null);
  const phoneR = useRef<TextInputInstance>(null);
  const set = (k: keyof typeof f) => (v: string) =>
    setF((o) => {
      if (k === 'phone') return { ...o, phone: v.replace(/\D/g, '').slice(0, 10) };
      if (k !== 'pin') return { ...o, [k]: v };
      const pin = v.replace(/\D/g, '').slice(0, 6);
      // Prefill state from the PIN unless the shopper typed their own.
      const guess = stateForPin(pin);
      const autoState = !o.state || o.state === stateForPin(o.pin);
      return { ...o, pin, state: guess && autoState ? guess : o.state };
    });

  const errs: Partial<Record<keyof typeof f, string>> = {
    name: f.name.trim().length < 2 ? 'Enter the recipient’s name' : undefined,
    phone: !validPhone(f.phone) ? 'Enter a 10-digit mobile number' : undefined,
    line1: !f.line1.trim() ? 'Enter house / flat and street' : undefined,
    locality: !f.locality.trim() ? 'Enter locality or area' : undefined,
    city: !f.city.trim() ? 'Enter city' : undefined,
    state: !f.state.trim() ? 'Enter state' : undefined,
    pin: !isValidPin(f.pin) ? 'Enter a valid 6-digit PIN code' : !isServiceable(f.pin) ? AREA_MESSAGE : undefined,
  };
  const e = (k: keyof typeof f) => (tried ? errs[k] : undefined);

  const submit = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    save({ id: old?.id ?? String(Date.now()), ...f, name: f.name.trim(), instructions: f.instructions.trim() || undefined });
    if (next) router.replace(next as '/home');
    else router.back();
  };

  const fields = (
    <>
      <Button title={locating === 'busy' ? 'Finding your address' : 'Use my current location'} kind="outlined" disabled={locating === 'busy'} onPress={locate} />
      {locating === 'failed' ? <Txt v="bodySm">We could not read your location. Please type the address.</Txt> : null}
      <Field ref={pinR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => line1R.current?.focus()} label="PIN code" value={f.pin} onChangeText={set('pin')} keyboardType="number-pad" autoComplete="postal-code" error={e('pin') ?? (f.pin.length === 6 && !isServiceable(f.pin) ? AREA_MESSAGE : undefined)} hint="We fill in the state from it." />
      <Field ref={line1R} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => localityR.current?.focus()} label="House / flat, street" value={f.line1} onChangeText={set('line1')} autoComplete="address-line1" error={e('line1')} />
      <Field ref={localityR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => cityR.current?.focus()} label="Locality / area" value={f.locality} onChangeText={set('locality')} autoComplete="address-line2" error={e('locality')} />
      <View style={{ flexDirection: 'row', gap: S.md }}>
        <View style={{ flex: 1 }}>
          <Field ref={cityR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => stateR.current?.focus()} label="City" value={f.city} onChangeText={set('city')} autoComplete="postal-address-locality" error={e('city')} />
        </View>
        <View style={{ flex: 1 }}>
          <Field ref={stateR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => nameR.current?.focus()} label="State" value={f.state} onChangeText={set('state')} autoComplete="postal-address-region" error={e('state')} />
        </View>
      </View>
      <Field ref={nameR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => phoneR.current?.focus()} label="Recipient name" value={f.name} onChangeText={set('name')} autoComplete="name" error={e('name')} />
      <Field ref={phoneR} returnKeyType="done" onSubmitEditing={() => phoneR.current?.blur()} label="Mobile number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" prefix="+91" autoComplete="tel" error={e('phone')} />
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
      <Field label="Delivery instructions (optional)" value={f.instructions} onChangeText={set('instructions')} placeholder="Landmark, gate code, preferred time" multiline />
    </>
  );

  if (next) {
    // Second step of sign-up: same shell as the register screen, actions pinned above the nav bar.
    return (
      <AuthShell
        title="Where should we deliver?"
        sub="Save your address now and checkout is one tap later. You can add more from Profile."
        step={[2, 2]}
        footer={
          <>
            <Button title="Save address" onPress={submit} />
            <Button title="Skip for now" kind="text" onPress={() => router.replace(next as '/home')} />
          </>
        }>
        {fields}
      </AuthShell>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior="padding">
      <AppBar title={old ? 'Edit address' : 'New address'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xl }}>
        {fields}
      </ScrollView>
      {/* Pinned above the system nav bar so Save is always reachable. */}
      <View style={[{ backgroundColor: C.card, paddingHorizontal: S.lg, paddingTop: S.md, paddingBottom: insets.bottom + S.md, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow]}>
        <Button title="Save address" onPress={submit} />
      </View>
    </KeyboardAvoidingView>
  );
}
