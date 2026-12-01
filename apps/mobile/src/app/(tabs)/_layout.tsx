import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui';
import { cartCount, useApp } from '@/store/app';
import { C, F } from '@/theme';

const tab = (title: string, icon: IconName, active: IconName) => ({
  title,
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => <Icon name={focused ? active : icon} color={color as string} size={24} />,
});

export default function TabLayout() {
  const count = useApp((s) => cartCount(s.cart));
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.leaf,
        tabBarInactiveTintColor: C.inkMute,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, paddingTop: 6, height: 64 + insets.bottom },
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: C.madder, fontFamily: F.bold, fontSize: 11 },
        sceneStyle: { backgroundColor: C.cotton },
      }}>
      <Tabs.Screen name="home" options={tab('Home', 'home-outline', 'home')} />
      <Tabs.Screen name="categories" options={tab('Categories', 'view-grid-outline', 'view-grid')} />
      <Tabs.Screen name="wishlist" options={tab('Wishlist', 'heart-outline', 'heart')} />
      <Tabs.Screen name="cart" options={{ ...tab('Cart', 'shopping-outline', 'shopping'), tabBarBadge: count || undefined }} />
      <Tabs.Screen name="profile" options={tab('Profile', 'account-outline', 'account')} />
    </Tabs>
  );
}
