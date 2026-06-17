import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RestaurantTabParamList } from './types';
import { RestaurantDashboardScreen } from '../screens/restaurant/RestaurantDashboardScreen';
import { RestaurantOrdersScreen } from '../screens/restaurant/RestaurantOrdersScreen';
import { MenuManagementScreen } from '../screens/restaurant/MenuManagementScreen';
import { ReportsScreen } from '../screens/restaurant/ReportsScreen';
import { RestaurantProfileScreen } from '../screens/restaurant/RestaurantProfileScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator<RestaurantTabParamList>();

export function RestaurantNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Dashboard: 'grid',
            Orders: 'receipt',
            Menu: 'restaurant',
            Reports: 'bar-chart',
            Profile: 'person',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={RestaurantDashboardScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Orders" component={RestaurantOrdersScreen} options={{ title: 'Orders' }} />
      <Tab.Screen name="Menu" component={MenuManagementScreen} options={{ title: 'Menu' }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: 'Reports' }} />
      <Tab.Screen name="Profile" component={RestaurantProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
