import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Switch, type TextInputInstance, View } from 'react-native';

import { AuthShell, validPhone } from '@/components/AuthShell';
import { GenderChips } from '@/components/Avatar';
import { Button, Field, Icon, Txt } from '@/components/ui';
import { useApp, type Gender } from '@/store/app';
import { C, S } from '@/theme';

export default function Register() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const signIn = useApp((s) => s.signIn);
  const setWhatsapp = useApp((s) => s.setWhatsapp);
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '' });
  const [wa, setWa] = useState(true);
  const [gender, setGender] = useState<Gender>();
  const [tried, setTried] = useState(false);
  const phoneR = useRef<TextInputInstance>(null);
  const emailR = useRef<TextInputInstance>(null);
  const passR = useRef<TextInputInstance>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: k === 'phone' ? v.replace(/\D/g, '').slice(0, 10) : v }));

  const errs = {
    name: f.name.trim().length < 2 ? 'Enter your full name' : null,
    phone: !validPhone(f.phone) ? 'Enter a 10-digit Indian mobile number' : null,
    email: f.email && !/^\S+@\S+\.\S+$/.test(f.email) ? 'Enter a valid email or leave it blank' : null,
    password: f.password.length < 6 ? 'Use at least 6 characters' : null,
  };
  const submit = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    signIn({ name: f.name.trim(), phone: f.phone, email: f.email || undefined, ...(gender && { gender }) });
    setWhatsapp(wa);
    // New accounts save a delivery address next (skippable), then continue where they were headed.
    router.replace({ pathname: '/address-new', params: { next: next ?? '/home' } });
  };
  const e = (k: keyof typeof errs) => (tried ? errs[k] : null);

  return (
    <AuthShell title="Create your account" sub="Takes a minute. Only your name, mobile number and password are required." step={[1, 2]}>
      <Field returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => phoneR.current?.focus()} label="Full name" value={f.name} onChangeText={set('name')} autoComplete="name" error={e('name')} />
      <GenderChips value={gender} onChange={setGender} />
      <Field ref={phoneR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailR.current?.focus()} label="Mobile number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" prefix="+91" autoComplete="tel" error={e('phone')} />
      <Field ref={emailR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passR.current?.focus()} label="Email (optional)" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={e('email')} hint="For invoices and password reset" />
      <Field ref={passR} returnKeyType="done" label="Password" value={f.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" error={e('password')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 48 }}>
        <Icon name="whatsapp" color={C.whatsapp} size={26} />
        <View style={{ flex: 1 }}>
          <Txt v="label">Order updates on WhatsApp</Txt>
          <Txt v="bodySm">Confirmation, dispatch and delivery messages. You can change this later.</Txt>
        </View>
        <Switch value={wa} onValueChange={setWa} trackColor={{ true: C.whatsapp, false: C.line }} thumbColor={C.card} accessibilityLabel="Order updates on WhatsApp" />
      </View>
      <Button title="Create account" onPress={submit} />
      <Button title="I already have an account" kind="text" onPress={() => router.back()} />
    </AuthShell>
  );
}
