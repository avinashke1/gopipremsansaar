import { router } from 'expo-router';
import { useState } from 'react';

import { AuthShell, validPhone } from '@/components/AuthShell';
import { Button, Field, Notice } from '@/components/ui';

export default function ForgotPassword() {
  const [phone, setPhone] = useState('');
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <AuthShell title="Reset password" sub="Enter the mobile number on your account and we will send a reset code.">
      <Field
        label="Mobile number"
        value={phone}
        onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
        keyboardType="phone-pad" prefix="+91"
        error={tried && !validPhone(phone) ? 'Enter a 10-digit Indian mobile number' : null}
      />
      {sent ? (
        <Notice tone="gold" title="Reset is not connected yet" icon="clock-outline">
          No code was sent. Password reset will work once the SMS/email provider is configured on the server.
        </Notice>
      ) : null}
      <Button
        title="Send reset code"
        onPress={() => {
          setTried(true);
          if (validPhone(phone)) setSent(true);
        }}
      />
      <Button title="Back to sign in" kind="text" onPress={() => router.back()} />
    </AuthShell>
  );
}
