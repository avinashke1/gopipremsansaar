// Edit the account: photo, name, email. The server checks every photo before it is kept.
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, GenderChips } from '@/components/Avatar';
import { AppBar, Button, Field, Notice } from '@/components/ui';
import { deleteAccount, savePhoto, saveProfile } from '@/lib/actions';
import { useT } from '@/lib/useT';
import { realName } from '@/lib/userName';
import { useApp } from '@/store/app';
import { C, S } from '@/theme';

export default function AccountEdit() {
  const insets = useSafeAreaInsets();
  const user = useApp((s) => s.user);
  const t = useT();
  const [name, setName] = useState(realName(user?.name));
  const [email, setEmail] = useState(user?.email ?? '');
  const [gender, setGender] = useState(user?.gender);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<'photo' | 'save'>();
  const [error, setError] = useState('');

  if (!user) return <Redirect href={{ pathname: '/login', params: { next: '/account-edit' } }} />;

  const run = async (what: 'photo' | 'save', job: () => Promise<void>) => {
    setBusy(what);
    setError('');
    try {
      await job();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6, base64: true });
    const data = res.canceled ? null : res.assets[0].base64;
    if (data) await run('photo', () => savePhoto(data));
  };

  const nameError = name.trim().length < 2 ? 'Enter your name' : undefined;
  const emailError = email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'Enter a valid email address' : undefined;

  const save = () => {
    setTried(true);
    if (nameError || emailError) return;
    run('save', async () => {
      await saveProfile({ name: name.trim(), email: email.trim(), gender });
      router.back();
    });
  };

  const confirmDelete = () =>
    Alert.alert(t('Delete account?'), t('Your name, photo and contact details are erased. Past order records are kept, as the law requires. This cannot be undone.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => run('save', async () => { await deleteAccount(); router.replace('/home'); }) },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior="padding">
      <AppBar title="Edit profile" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xl }}>
        <View style={{ alignItems: 'center', gap: S.sm }}>
          <Avatar name={name} photo={user.photo} gender={gender} size={104} />
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Button title={user.photo ? 'Change photo' : 'Upload photo'} icon="camera-outline" kind="tonal" loading={busy === 'photo'} onPress={pick} />
            {user.photo && <Button title="Remove" kind="text" onPress={() => run('photo', () => savePhoto(null))} />}
          </View>
        </View>
        {error ? <Notice tone="warn" icon="alert-circle-outline" title={error} /> : null}
        <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" error={tried ? nameError : undefined} />
        <GenderChips value={gender} onChange={setGender} />
        <Field label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? emailError : undefined} />
        <Field label="Mobile number" value={user.phone} editable={false} prefix="+91" hint="You sign in with this number." />
        <Button title="Delete account" kind="text" onPress={confirmDelete} />
      </ScrollView>
      <View style={{ paddingHorizontal: S.lg, paddingTop: S.sm, paddingBottom: insets.bottom + S.md }}>
        <Button title="Save changes" loading={busy === 'save'} onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}
