import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DeliveryRequest } from '../../types';
import { SOCKET_EVENTS } from '../../constants/config';
import { socketService } from '../../services/socketService';
import { colors, typography, spacing } from '../../theme';

const MOCK_REQUESTS: DeliveryRequest[] = [
  {
    id: 'dr1',
    orderId: 'order_demo1',
    restaurantName: 'Burger Palace',
    customerAddress: '123 Main Street, Apt 4B',
    distance: '2.3 km',
    earnings: 8.5,
    pickupAddress: '789 Food Street',
    status: 'pending',
  },
  {
    id: 'dr2',
    orderId: 'order_demo2',
    restaurantName: 'Dragon Wok',
    customerAddress: '456 Business Ave',
    distance: '3.1 km',
    earnings: 10.0,
    pickupAddress: '321 Asia Lane',
    status: 'pending',
  },
];

export function DeliveryRequestsScreen() {
  const [requests, setRequests] = useState<DeliveryRequest[]>(MOCK_REQUESTS);

  useEffect(() => {
    const unsubscribe = socketService.on(
      SOCKET_EVENTS.DELIVERY_REQUEST,
      (data: unknown) => {
        setRequests((prev) => [data as DeliveryRequest, ...prev]);
      }
    );
    return unsubscribe;
  }, []);

  const handleAccept = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'accepted' as const } : r))
    );
    Alert.alert('Accepted', 'Navigate to restaurant for pickup');
  };

  const handleReject = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const pending = requests.filter((r) => r.status === 'pending');

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={pending}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="bicycle-outline" size={64} color={colors.border} />
          <Text style={styles.emptyTitle}>No delivery requests</Text>
          <Text style={styles.emptyText}>Go online to receive requests</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Card style={styles.card}>
          <Text style={styles.restaurant}>{item.restaurantName}</Text>
          <View style={styles.row}>
            <Ionicons name="restaurant-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.address}>Pickup: {item.pickupAddress}</Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.address}>Deliver: {item.customerAddress}</Text>
          </View>
          <View style={styles.meta}>
            <Text style={styles.distance}>{item.distance}</Text>
            <Text style={styles.earnings}>${item.earnings.toFixed(2)}</Text>
          </View>
          <View style={styles.actions}>
            <Button title="Accept" size="sm" onPress={() => handleAccept(item.id)} style={styles.btn} />
            <Button title="Reject" size="sm" variant="outline" onPress={() => handleReject(item.id)} style={styles.btn} />
          </View>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  empty: { alignItems: 'center', marginTop: spacing.xl * 2 },
  emptyTitle: { ...typography.h2, color: colors.text, marginTop: spacing.md },
  emptyText: { ...typography.body, color: colors.textSecondary },
  card: { marginBottom: spacing.md },
  restaurant: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  address: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  distance: { ...typography.body, color: colors.textSecondary },
  earnings: { ...typography.h3, color: colors.success },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  btn: { flex: 1 },
});
