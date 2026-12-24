// Edit the on-device demo account: photo, name, email and preferred way to pay.
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, GenderChips } from '@/components/Avatar';
import { AppBar, Button, Chip, Field, Notice, Txt } from '@/components/ui';
import { realName } from '@/lib/userName';
import { useApp, type Payment } from '@/store/app';
import { C, S } from '@/theme';

export default function AccountEdit() {
  const insets = useSafeAreaInsets();
  const user = useApp((s) => s.user);
  const update = useApp((s) => s.updateUser);
  const [name, setName] = useState(realName(user?.name));
  const [email, setEmail] = useState(user?.email ?? '');
  const [photo, setPhoto] = useState(user?.photo);
  const [pay, setPay] = useState<Payment>(user?.payment ?? 'phonepe');
  const [gender, setGender] = useState(user?.gender);
  const [tried, setTried] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  if (!user) return <Redirect href={{ pathname: '/login', params: { next: '/account-edit' } }} />;

  const pick = async () => {
    setPhotoError(false);
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const nameError = name.trim().length < 2 ? 'Enter your name' : undefined;
  const emailError = email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'Enter a valid email address' : undefined;

  const save = async () => {
    setTried(true);
    if (nameError || emailError) return;
    let saved = photo;
    // The picker hands back a cache file Android may delete, so keep our own copy.
    if (photo && photo !== user.photo) {
      try {
        const dest = new File(Paths.document, `avatar-${Date.now()}.jpg`);
        await new File(photo).copy(dest);
        saved = dest.uri;
      } catch {
        setPhotoError(true);
        return;
      }
    }
    if (user.photo && user.photo !== saved) {
      try {
        new File(user.photo).delete();
      } catch {
        // already gone
      }
    }
    update({ name: name.trim(), email: email.trim() || undefined, photo: saved, payment: pay, gender });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior="padding">
      <AppBar title="Edit profile" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: S.lg, gap: S.lg, paddingBottom: S.xl }}>
        <View style={{ alignItems: 'center', gap: S.sm }}>
          <Avatar name={name} photo={photo} gender={gender} size={104} />
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Button title={photo ? 'Change photo' : 'Upload photo'} icon="camera-outline" kind="tonal" onPress={pick} />
            {photo && <Button title="Remove" kind="text" onPress={() => setPhoto(undefined)} />}
          </View>
        </View>
        {photoError && <Notice tone="warn" icon="alert-circle-outline" title="Photo not saved">Try another picture.</Notice>}
        <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" error={tried ? nameError : undefined} />
        <GenderChips value={gender} onChange={setGender} />
        <Field label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? emailError : undefined} />
        <Field label="Mobile number" value={user.phone} editable={false} prefix="+91" hint="You sign in with this number." />
        <View style={{ gap: S.sm }}>
          <Txt v="titleSm">Preferred payment</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
            <Chip label="PhonePe" selected={pay === 'phonepe'} onPress={() => setPay('phonepe')} />
            <Chip label="Scan UPI QR" selected={pay === 'qr'} onPress={() => setPay('qr')} />
          </View>
          <Txt v="bodySm">Selected for you at checkout. The app never stores card, bank or UPI details.</Txt>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: S.lg, paddingTop: S.sm, paddingBottom: insets.bottom + S.md }}>
        <Button title="Save changes" onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}
