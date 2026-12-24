import { router } from 'expo-router';

import { AuthShell } from '@/components/AuthShell';
import { Button, Notice } from '@/components/ui';

export default function ForgotPassword() {
  return (
    <AuthShell title="Reset password" sub="We reset passwords for you after checking it is your number.">
      <Notice title="Contact our support team" icon="lifebuoy">
        Message us from the mobile number on your account. We will send you a new password.
      </Notice>
      <Button title="Help & support" onPress={() => router.push('/help')} />
      <Button title="Back to sign in" kind="text" onPress={() => router.back()} />
    </AuthShell>
  );
}
