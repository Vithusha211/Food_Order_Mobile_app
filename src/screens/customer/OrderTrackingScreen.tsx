import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrderStatusTracker } from '../../components/common/OrderStatusTracker';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useOrders } from '../../context';
import { ORDER_STATUS_LABELS } from '../../constants/orderStatus';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CustomerStackParamList, 'OrderTracking'>;

const { width } = Dimensions.get('window');

export function OrderTrackingScreen({ navigation, route }: Props) {
  const { orderId } = route.params;
  const { orders, activeOrder, riderLocation } = useOrders();
  const order = orders.find((o) => o.id === orderId) || activeOrder;
  const [mapReady, setMapReady] = useState(false);

  const deliveryLat = order?.deliveryAddress.latitude || 40.7128;
  const deliveryLng = order?.deliveryAddress.longitude || -74.006;
  const riderLat = riderLocation?.latitude || deliveryLat + 0.005;
  const riderLng = riderLocation?.longitude || deliveryLng - 0.003;

  if (!order) {
    return (
      <View style={styles.error}>
        <Text>Order not found</Text>
      </View>
    );
  }

  const showMap = order.status === 'out_for_delivery' || order.status === 'delivered';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderId}>Order #{order.id.slice(-6)}</Text>
          <Text style={styles.status}>{ORDER_STATUS_LABELS[order.status]}</Text>
        </View>
        <ConnectionStatus />
      </View>

      <Card style={styles.trackerCard}>
        <OrderStatusTracker status={order.status} />
      </Card>

      {showMap && (
        <View style={styles.mapContainer}>
          <Text style={styles.mapTitle}>Rider Location (Live)</Text>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: (deliveryLat + riderLat) / 2,
              longitude: (deliveryLng + riderLng) / 2,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            }}
            onMapReady={() => setMapReady(true)}
          >
            <Marker
              coordinate={{ latitude: deliveryLat, longitude: deliveryLng }}
              title="Delivery Address"
              pinColor={colors.primary}
            />
            {riderLocation && (
              <Marker
                coordinate={{ latitude: riderLat, longitude: riderLng }}
                title="Rider"
                description="Your delivery rider"
              />
            )}
          </MapView>
          {!mapReady && (
            <Text style={styles.mapLoading}>Loading map...</Text>
          )}
        </View>
      )}

      <Card style={styles.detailsCard}>
        <Text style={styles.restaurant}>{order.restaurantName}</Text>
        {order.items.map((item) => (
          <Text key={item.menuItem.id} style={styles.item}>
            {item.quantity}x {item.menuItem.name}
          </Text>
        ))}
        <Text style={styles.total}>Total: ${order.total.toFixed(2)}</Text>
      </Card>

      {order.status === 'delivered' && (
        <Button
          title="Rate Your Order"
          onPress={() => navigation.navigate('Review', { orderId: order.id })}
          style={styles.reviewBtn}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  orderId: { ...typography.caption, color: colors.textSecondary },
  status: { ...typography.h2, color: colors.primary },
  trackerCard: { marginBottom: spacing.md },
  mapContainer: { marginBottom: spacing.md },
  mapTitle: { ...typography.body, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  map: { width: width - spacing.lg * 2, height: 200, borderRadius: 12 },
  mapLoading: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
  detailsCard: { marginBottom: spacing.md },
  restaurant: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  item: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: 2 },
  total: { ...typography.body, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
  reviewBtn: { marginTop: spacing.sm },
});
