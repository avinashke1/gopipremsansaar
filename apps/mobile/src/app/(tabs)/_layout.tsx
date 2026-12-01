import { Tabs } from 'expo-router';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui';
import { cartCount, useApp } from '@/store/app';
import { C, F } from '@/theme';

const tab = (title: string, icon: IconName, active: IconName) => ({
  title,
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? C.primaryTint : 'transparent' }}>
      <Icon name={focused ? active : icon} color={color as string} size={22} />
    </View>
  ),
});

export default function TabLayout() {
  const count = useApp((s) => cartCount(s.cart));
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.inkMute,
        tabBarStyle: { backgroundColor: C.ground, borderTopColor: C.line, paddingTop: 6, height: 64 + insets.bottom },
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: C.accentInk, fontFamily: F.bold, fontSize: 11, marginLeft: 8, marginTop: -2 },
        sceneStyle: { backgroundColor: C.ground },
      }}>
      <Tabs.Screen name="home" options={tab('Home', 'home-outline', 'home')} />
      <Tabs.Screen name="categories" options={tab('Categories', 'view-grid-outline', 'view-grid')} />
      <Tabs.Screen name="wishlist" options={tab('Wishlist', 'heart-outline', 'heart')} />
      <Tabs.Screen name="cart" options={{ ...tab('Cart', 'shopping-outline', 'shopping'), tabBarBadge: count || undefined }} />
      <Tabs.Screen name="profile" options={tab('Profile', 'account-outline', 'account')} />
    </Tabs>
  );
}
