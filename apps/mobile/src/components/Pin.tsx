import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { STORE } from '@/config/store';
import { ETA, isValidPin, rupees, shippingFor, ZONE_LABEL, zoneFor } from '@/lib/pricing';
import { AREA_MESSAGE, isServiceable } from '@/lib/serviceArea';
import { useApp } from '@/store/app';
import { useLocale, useT } from '@/lib/useT';
import { C, R, S } from '@/theme';

import { Button, DemoTag, Field, Icon, Txt } from './ui';

export function etaText(pin: string, locale: string) {
  const [a, b] = ETA[zoneFor(STORE.originPin, pin)];
  const d = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  return `${d(a)} – ${d(b)}`;
}

/** Bottom sheet to set the delivery PIN code. GPS is never required. */
export function PinSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const current = useApp((s) => s.pin);
  const t = useT();
  const setPin = useApp((s) => s.setPin);
  const [pin, setLocal] = useState(current ?? '');
  const [tried, setTried] = useState(false);
  const ok = isValidPin(pin) && isServiceable(pin);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={{ flex: 1, backgroundColor: C.scrim }} onPress={onClose} accessibilityLabel={t('Close')} />
        <View style={{ backgroundColor: C.ground, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: S.xl, paddingBottom: insets.bottom + S.xl, gap: S.lg }}>
          <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: C.line }} />
          <Txt v="headline">Where should we deliver?</Txt>
          <Field
            label="PIN code"
            value={pin}
            onChangeText={(t) => setLocal(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoFocus
            placeholder="6-digit PIN"
            error={pin.length === 6 && !isServiceable(pin) ? AREA_MESSAGE : tried && !ok ? 'Enter a valid 6-digit PIN code' : null}
            hint="We use your PIN to check delivery and charges."
          />
          <Button
            title="Check delivery"
            onPress={() => {
              setTried(true);
              if (!ok) return;
              setPin(pin);
              onClose();
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Inline serviceability result for the current PIN. */
export function DeliveryEstimate({ itemTotal, free }: { itemTotal: number; free?: boolean }) {
  const pin = useApp((s) => s.pin);
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const zone = pin && isServiceable(pin) ? zoneFor(STORE.originPin, pin) : null;
  const fee = zone && !free ? shippingFor(zone, itemTotal || 1, STORE.shipping) : 0;
  return (
    <View style={{ borderWidth: 1, borderColor: C.line, borderRadius: R.md, backgroundColor: C.card }}>
      <Pressable android_ripple={{ color: C.ripple }} onPress={() => setOpen(true)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.md, minHeight: 56 }}>
        <Icon name="truck-delivery-outline" color={C.primary} />
        {pin && zone ? (
          <View style={{ flex: 1 }}>
            <Txt v="label">
              Delivers to {pin} by {etaText(pin, locale)}
            </Txt>
            <Txt v="bodySm">
              {ZONE_LABEL[zone]} · {fee === 0 ? 'Free delivery' : `Delivery ${rupees(fee)}`}
              {fee > 0 ? ` · free above ${rupees(STORE.shipping.freeAbove)}` : ''}
            </Txt>
          </View>
        ) : (
          <Txt v="label" style={{ flex: 1 }}>
            {pin ? AREA_MESSAGE : 'Check delivery to your PIN code'}
          </Txt>
        )}
        <Txt v="label" style={{ color: C.accentInk }}>
          {pin ? 'Change' : 'Check'}
        </Txt>
      </Pressable>
      {zone && (
        <View style={{ paddingHorizontal: S.md, paddingBottom: S.sm }}>
          <DemoTag text="MOCK ESTIMATE" />
        </View>
      )}
      <PinSheet visible={open} onClose={() => setOpen(false)} />
    </View>
  );
}
