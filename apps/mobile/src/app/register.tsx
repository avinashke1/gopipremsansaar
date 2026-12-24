import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInputInstance } from 'react-native';

import { AuthShell, validPhone } from '@/components/AuthShell';
import { GenderChips } from '@/components/Avatar';
import { Button, Field, Notice } from '@/components/ui';
import { register } from '@/lib/actions';
import { type Gender } from '@/store/app';

export default function Register() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '' });
  const [gender, setGender] = useState<Gender>();
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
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
  const submit = async () => {
    setTried(true);
    if (Object.values(errs).some(Boolean) || busy) return;
    setBusy(true);
    setError('');
    try {
      await register({ name: f.name.trim(), phone: f.phone, password: f.password, email: f.email || undefined, gender });
      // New accounts save a delivery address next (skippable), then continue where they were headed.
      router.replace({ pathname: '/address-new', params: { next: next ?? '/home' } });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  const e = (k: keyof typeof errs) => (tried ? errs[k] : null);

  return (
    <AuthShell title="Create your account" sub="Takes a minute. Only your name, mobile number and password are required." step={[1, 2]}>
      <Field returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => phoneR.current?.focus()} label="Full name" value={f.name} onChangeText={set('name')} autoComplete="name" error={e('name')} />
      <GenderChips value={gender} onChange={setGender} />
      <Field ref={phoneR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailR.current?.focus()} label="Mobile number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" prefix="+91" autoComplete="tel" error={e('phone')} />
      <Field ref={emailR} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passR.current?.focus()} label="Email (optional)" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={e('email')} />
      <Field ref={passR} returnKeyType="done" label="Password" value={f.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" error={e('password')} />
      {error ? <Notice tone="warn" icon="alert-circle-outline" title={error} /> : null}
      <Button title="Create account" loading={busy} onPress={submit} />
      <Button title="I already have an account" kind="text" onPress={() => router.back()} />
    </AuthShell>
  );
}
