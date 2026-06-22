import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { useAuth, useOrders } from '../../context';
import { colors, typography, spacing } from '../../theme';

export function RestaurantDashboardScreen() {
  const { user } = useAuth();
  const { getOrdersByRestaurant, refreshOrders } = useOrders();
  const restaurantId = user?.restaurantId || '';
  const orders = getOrdersByRestaurant(restaurantId);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);
  const pending = orders.filter((o) => o.status === 'placed').length;
  const preparing = orders.filter((o) => o.status === 'preparing').length;
  const todayRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const stats = [
    { label: 'New Orders', value: pending, icon: 'notifications' as const, color: colors.primary },
    { label: 'Preparing', value: preparing, icon: 'restaurant' as const, color: colors.warning },
    { label: "Today's Revenue", value: `$${todayRevenue.toFixed(0)}`, icon: 'cash' as const, color: colors.success },
    { label: 'Total Orders', value: orders.length, icon: 'receipt' as const, color: colors.info },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{user?.restaurantProfile?.companyName || 'My Restaurant'}</Text>
          <Text style={styles.subtitle}>Restaurant Dashboard</Text>
        </View>
        <ConnectionStatus />
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <Card key={stat.label} style={styles.statCard}>
            <Ionicons name={stat.icon} size={28} color={stat.color} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Card>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Recent Orders</Text>
      {orders.slice(0, 5).map((order) => (
        <Card key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderId}>#{order.id.slice(-6)}</Text>
            <Text style={styles.orderStatus}>{order.status.replace(/_/g, ' ')}</Text>
          </View>
          <Text style={styles.orderItems}>
            {order.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
          </Text>
          <Text style={styles.orderTotal}>${order.total.toFixed(2)}</Text>
        </Card>
      ))}
      {orders.length === 0 && (
        <Text style={styles.empty}>No orders yet. Waiting for customers...</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg },
  greeting: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.lg },
  statCard: { width: '47%', alignItems: 'center', padding: spacing.md },
  statValue: { ...typography.h2, color: colors.text, marginTop: spacing.sm },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  orderCard: { marginBottom: spacing.sm },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  orderId: { ...typography.body, fontWeight: '600', color: colors.text },
  orderStatus: { ...typography.caption, color: colors.primary, fontWeight: '600', textTransform: 'capitalize' },
  orderItems: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  orderTotal: { ...typography.body, fontWeight: '700', color: colors.primary, marginTop: spacing.xs },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
});
