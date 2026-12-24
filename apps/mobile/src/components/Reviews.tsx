// Customer reviews. Only verified buyers can write one; there are no sample or seeded ratings.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { isClean } from '@/lib/profanity';
import { hasBought, reviewKey, summary } from '@/lib/reviews';
import { firstName } from '@/lib/userName';
import { mockStage, TRACKING_STAGES, useApp, type Order } from '@/store/app';
import { useLocale } from '@/lib/useT';
import { R, S, usePal } from '@/theme';

import { Avatar } from './Avatar';
import { Button, card, Field, Icon, Txt } from './ui';

const delivered = (o: Order) => mockStage(o) === TRACKING_STAGES.length - 1;
const STARS = [1, 2, 3, 4, 5];
const GOLD = '#D99A14';

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessible accessibilityLabel={`${value.toFixed(1)} out of 5 stars`}>
      {STARS.map((n) => (
        <Icon key={n} name={value >= n - 0.25 ? 'star' : value >= n - 0.75 ? 'star-half-full' : 'star-outline'} size={size} color={GOLD} />
      ))}
    </View>
  );
}

export function Reviews({ productId }: { productId: string }) {
  const C = usePal();
  const key = reviewKey(productId);
  const all = useApp((s) => s.reviews);
  const locale = useLocale();
  const user = useApp((s) => s.user);
  const orders = useApp((s) => s.orders);
  const add = useApp((s) => s.addReview);
  const list = all.filter((r) => r.key === key);
  const { count, average } = summary(list);
  const mine = user ? list.find((r) => r.phone === user.phone) : undefined;
  const eligible = !!user && hasBought(orders, user.phone, key, delivered);
  const [writing, setWriting] = useState(false);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);

  const open = () => {
    setStars(mine?.stars ?? 0);
    setText(mine?.text ?? '');
    setTried(false);
    setWriting(true);
  };
  const submit = () => {
    setTried(true);
    if (!isClean(text)) return;
    if (add(productId, stars, text)) setWriting(false);
  };

  return (
    <View style={{ paddingHorizontal: S.lg, gap: S.md }}>
      <Txt v="title" accessibilityRole="header">
        Customer reviews
      </Txt>
      {count > 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <Txt v="priceLg">{average.toFixed(1)}</Txt>
          <View>
            <Stars value={average} size={20} />
            <Txt v="bodySm">
              {count} verified {count === 1 ? 'review' : 'reviews'}
            </Txt>
          </View>
        </View>
      ) : (
        <Txt v="body" style={{ color: C.inkSoft }}>
          No reviews yet.
        </Txt>
      )}

      {writing ? (
        <View style={[card, { padding: S.lg, gap: S.md }]}>
          <Txt v="titleSm">Your rating</Txt>
          <View style={{ flexDirection: 'row' }} accessibilityRole="radiogroup">
            {STARS.map((n) => (
              <Pressable key={n} onPress={() => setStars(n)} accessibilityRole="radio" accessibilityState={{ checked: stars === n }} accessibilityLabel={`${n} ${n === 1 ? 'star' : 'stars'}`} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={n <= stars ? 'star' : 'star-outline'} size={34} color={GOLD} />
              </Pressable>
            ))}
          </View>
          {tried && !stars && (
            <Txt v="bodySm" style={{ color: C.danger }}>
              Choose 1 to 5 stars.
            </Txt>
          )}
          <Field label="Your review (optional)" value={text} onChangeText={setText} multiline maxLength={500} placeholder="What did you like or not like?" error={tried && !isClean(text) ? 'Please remove offensive or explicit words to post your review.' : undefined} />
          <Button title={mine ? 'Update review' : 'Post review'} onPress={submit} />
          <Button title="Cancel" kind="text" onPress={() => setWriting(false)} />
        </View>
      ) : eligible ? (
        <Button title={mine ? 'Edit your review' : 'Rate and review'} icon="star-outline" kind="outlined" onPress={open} />
      ) : (
        <View style={{ flexDirection: 'row', gap: S.sm, alignItems: 'flex-start' }}>
          <Icon name="shield-check-outline" size={18} color={C.inkMute} />
          <Txt v="bodySm" style={{ flex: 1 }}>
            Only customers who bought this can review it, once it has been delivered.
            {!user && ' Sign in to review your purchases.'}
          </Txt>
        </View>
      )}
      {!user && <Button title="Sign in" kind="text" onPress={() => router.push('/login')} />}

      {list.map((r) => (
        <View key={r.phone} style={[card, { padding: S.lg, gap: S.sm }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
            <Avatar name={r.name} size={36} />
            <View style={{ flex: 1 }}>
              <Txt v="label" raw={!!firstName(r.name)}>{firstName(r.name) || 'Customer'}</Txt>
              <Stars value={r.stars} />
            </View>
            <View style={{ backgroundColor: C.successTint, borderRadius: R.pill, paddingHorizontal: S.sm, paddingVertical: 2 }}>
              <Txt v="labelSm" style={{ color: C.success }}>
                Verified buyer
              </Txt>
            </View>
          </View>
          {!!r.text && <Txt v="body" raw>{r.text}</Txt>}
          <Txt v="bodySm" style={{ color: C.inkMute }}>
            {new Date(r.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
          </Txt>
        </View>
      ))}
    </View>
  );
}
