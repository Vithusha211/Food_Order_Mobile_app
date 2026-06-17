import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Card';
import { useAuth, useOrders } from '../../context';
import { ORDER_STATUS_LABELS } from '../../constants/orderStatus';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList, CustomerTabParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CustomerTabParamList, 'Orders'>,
  NativeStackScreenProps<CustomerStackParamList>
>;

export function OrdersHistoryScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { getOrdersByCustomer } = useOrders();
  const orders = user ? getOrdersByCustomer(user.id) : [];

  if (orders.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="receipt-outline" size={64} color={colors.border} />
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptyText}>Your order history will appear here</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={orders}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => navigation.navigate('OrderTracking', { orderId: item.id })}
        >
          <Card style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.restaurant}>{item.restaurantName}</Text>
              <Badge
                label={ORDER_STATUS_LABELS[item.status]}
                backgroundColor={item.status === 'delivered' ? colors.success : colors.primary}
              />
            </View>
            <Text style={styles.date}>
              {new Date(item.createdAt).toLocaleDateString()} · {item.items.length} items
            </Text>
            <Text style={styles.total}>${item.total.toFixed(2)}</Text>
          </Card>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  emptyTitle: { ...typography.h2, color: colors.text, marginTop: spacing.md },
  emptyText: { ...typography.body, color: colors.textSecondary },
  card: { marginBottom: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  restaurant: { ...typography.h3, color: colors.text, flex: 1 },
  date: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  total: { ...typography.body, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
});
