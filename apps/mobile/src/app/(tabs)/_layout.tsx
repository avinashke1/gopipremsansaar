import { Tabs } from 'expo-router';
import { Pressable, View, type ColorValue, type GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Icon, type IconName } from '@/components/ui';
import { cartCount, useApp } from '@/store/app';
import { C, F, fab } from '@/theme';

const tab = (title: string, icon: IconName, active: IconName) => ({
  title,
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? C.primaryTint : 'transparent' }}>
      <Icon name={focused ? active : icon} color={color as string} size={22} />
    </View>
  ),
});

/** Cart is the one dominant action: a raised kesar button in the centre of the bar. */
function CartButton({ onPress, count, focused }: { onPress?: (e: GestureResponderEvent) => void; count: number; focused: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart'}
        style={({ pressed }) => [
          { top: -20, width: 62, height: 62, borderRadius: 31, backgroundColor: C.accent, borderWidth: 4, borderColor: C.ground, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] },
          fab,
        ]}>
        <Icon name={focused ? 'shopping' : 'shopping-outline'} color={C.onPrimary} size={26} />
        {count > 0 && <Badge n={count} style={{ position: 'absolute', top: 4, right: 2, backgroundColor: C.primary, borderWidth: 2, borderColor: C.accent }} />}
      </Pressable>
    </View>
  );
}

export default function TabLayout() {
  const count = useApp((s) => cartCount(s.cart));
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.inkMute,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, paddingTop: 6, height: 66 + insets.bottom },
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 12 },
        sceneStyle: { backgroundColor: C.ground },
      }}>
      <Tabs.Screen name="home" options={tab('Home', 'home-outline', 'home')} />
      <Tabs.Screen name="categories" options={tab('Categories', 'view-grid-outline', 'view-grid')} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarButton: (p) => <CartButton onPress={p.onPress as (e: GestureResponderEvent) => void} count={count} focused={!!p['aria-selected']} />,
        }}
      />
      <Tabs.Screen name="wishlist" options={tab('Wishlist', 'heart-outline', 'heart')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'account-outline', 'account')} />
    </Tabs>
  );
}
