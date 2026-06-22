import React from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuth, useOrders } from '../../context';
import { ORDER_STATUS_LABELS } from '../../constants/orderStatus';
import { OrderStatus } from '../../types';
import { colors, typography, spacing } from '../../theme';

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: 'preparing',
  preparing: 'ready',
  ready: 'out_for_delivery',
};

export function RestaurantOrdersScreen() {
  const { user } = useAuth();
  const { getOrdersByRestaurant, updateOrderStatus } = useOrders();
  const orders = getOrdersByRestaurant(user?.restaurantId || '');

  const handleAccept = (orderId: string) => {
    updateOrderStatus(orderId, 'preparing');
    Alert.alert('Accepted', 'Order is now being prepared');
  };

  const handleReject = (orderId: string) => {
    Alert.alert('Reject Order', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => updateOrderStatus(orderId, 'cancelled') },
    ]);
  };

  const handleNextStatus = (orderId: string, currentStatus: OrderStatus) => {
    const next = NEXT_STATUS[currentStatus];
    if (next) updateOrderStatus(orderId, next);
  };

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={orders}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        <Text style={styles.empty}>No orders received yet</Text>
      }
      renderItem={({ item }) => (
        <Card style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.orderId}>Order #{item.id.slice(-6)}</Text>
            <Badge label={ORDER_STATUS_LABELS[item.status]} />
          </View>
          {item.items.map((i) => (
            <Text key={i.menuItem.id} style={styles.item}>
              {i.quantity}x {i.menuItem.name} — ${(i.menuItem.price * i.quantity).toFixed(2)}
            </Text>
          ))}
          {item.specialInstructions && (
            <Text style={styles.instructions}>Note: {item.specialInstructions}</Text>
          )}
          <Text style={styles.total}>Total: ${item.total.toFixed(2)}</Text>
          <Text style={styles.address}>
            Deliver to: {item.deliveryAddress.street}, {item.deliveryAddress.city}
          </Text>

          <View style={styles.actions}>
            {item.status === 'placed' && (
              <>
                <Button title="Accept" size="sm" onPress={() => handleAccept(item.id)} style={styles.actionBtn} />
                <Button title="Reject" size="sm" variant="outline" onPress={() => handleReject(item.id)} style={styles.actionBtn} />
              </>
            )}
            {NEXT_STATUS[item.status] && item.status !== 'placed' && (
              <Button
                title={`Mark as ${ORDER_STATUS_LABELS[NEXT_STATUS[item.status]!]}`}
                size="sm"
                onPress={() => handleNextStatus(item.id, item.status)}
              />
            )}
          </View>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  card: { marginBottom: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderId: { ...typography.h3, color: colors.text },
  item: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: 2 },
  instructions: { ...typography.caption, color: colors.warning, fontStyle: 'italic', marginTop: spacing.xs },
  total: { ...typography.body, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
  address: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionBtn: { flex: 1 },
});
