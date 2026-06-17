import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RiderTabParamList } from './types';
import { RiderDashboardScreen } from '../screens/rider/RiderDashboardScreen';
import { DeliveryRequestsScreen } from '../screens/rider/DeliveryRequestsScreen';
import { ActiveDeliveryScreen } from '../screens/rider/ActiveDeliveryScreen';
import { EarningsScreen } from '../screens/rider/EarningsScreen';
import { RiderProfileScreen } from '../screens/rider/RiderProfileScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator<RiderTabParamList>();

export function RiderNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Dashboard: 'speedometer',
            Requests: 'notifications',
            ActiveDelivery: 'navigate',
            Earnings: 'cash',
            Profile: 'person',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={RiderDashboardScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Requests" component={DeliveryRequestsScreen} options={{ title: 'Requests' }} />
      <Tab.Screen name="ActiveDelivery" component={ActiveDeliveryScreen} options={{ title: 'Active Delivery', headerShown: false }} />
      <Tab.Screen name="Earnings" component={EarningsScreen} options={{ title: 'Earnings' }} />
      <Tab.Screen name="Profile" component={RiderProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
