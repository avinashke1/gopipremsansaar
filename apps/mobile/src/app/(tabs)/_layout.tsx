import { Tabs } from 'expo-router';

import { Dock } from '@/components/Dock';

/** Sansaar is the two doors (no dock); Care, Jhula and Cart sit on the floating dock. */
export default function TabLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={({ state }) => {
        const route = state.routes[state.index].name;
        return route === 'home' ? null : <Dock route={route} />;
      }}
      screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="care" />
      <Tabs.Screen name="jhula" />
      <Tabs.Screen name="cart" />
    </Tabs>
  );
}
