import { Link, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, type TextInputInstance } from 'react-native';

import { AuthShell, validPhone } from '@/components/AuthShell';
import { Button, Field, Notice, Txt } from '@/components/ui';
import { useApp } from '@/store/app';
import { C } from '@/theme';

export default function Login() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const signIn = useApp((s) => s.signIn);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const pass = useRef<TextInputInstance>(null);
  const phoneErr = tried && !validPhone(phone) ? 'Enter a 10-digit Indian mobile number' : null;
  const passErr = tried && password.length < 6 ? 'Password must be at least 6 characters' : null;

  const submit = () => {
    setTried(true);
    if (!validPhone(phone) || password.length < 6) return;
    signIn({ name: 'Guest shopper', phone });
    router.replace((next as '/checkout') ?? '/home');
  };

  return (
    <AuthShell title="Welcome back" sub="Sign in to see your orders, saved addresses and wishlist.">
      <Field returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => pass.current?.focus()} label="Mobile number" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" prefix="+91" autoComplete="tel" placeholder="98XXXXXXXX" error={phoneErr} />
      <Field ref={pass} returnKeyType="go" onSubmitEditing={submit} label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" error={passErr} />
      <Link href="/forgot-password" asChild>
        <Pressable android_ripple={{ color: C.ripple }} style={{ alignSelf: 'flex-end', minHeight: 48, justifyContent: 'center' }} accessibilityRole="link">
          <Txt v="label" style={{ color: C.accentInk }}>
            Forgot password?
          </Txt>
        </Pressable>
      </Link>
      <Button title="Sign in" onPress={submit} />
      <Button title="Create an account" kind="outlined" onPress={() => router.push({ pathname: '/register', params: next ? { next } : {} })} />
      <Button title="Continue as guest" kind="text" onPress={() => router.replace('/home')} />
      <Notice title="Demo sign-in">Accounts are stored only on this phone until the Ojasvya Care server is connected. Any number and password of 6+ characters works.</Notice>
    </AuthShell>
  );
}
