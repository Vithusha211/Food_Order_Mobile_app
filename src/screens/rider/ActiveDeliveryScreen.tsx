import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { socketService } from '../../services/socketService';
import { colors, typography, spacing } from '../../theme';

const { width } = Dimensions.get('window');
const DEMO_ORDER_ID = 'order_active';

export function ActiveDeliveryScreen() {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<'pickup' | 'delivering' | 'completed'>('pickup');
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  const destination = { latitude: 40.7128, longitude: -74.006 };
  const restaurant = { latitude: 40.718, longitude: -74.01 };

  useEffect(() => {
    startLocationTracking();
    return () => {
      locationSubscription.current?.remove();
    };
  }, []);

  const startLocationTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Location permission is required for delivery tracking');
      return;
    }

    const current = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
    });

    locationSubscription.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 10 },
      (loc) => {
        const coords = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
        setLocation(coords);
        socketService.shareRiderLocation(
          DEMO_ORDER_ID,
          coords.latitude,
          coords.longitude
        );
      }
    );
  };

  const handleStatusUpdate = () => {
    if (deliveryStatus === 'pickup') {
      setDeliveryStatus('delivering');
      Alert.alert('Picked Up', 'Navigate to customer location');
    } else if (deliveryStatus === 'delivering') {
      setDeliveryStatus('completed');
      Alert.alert('Delivered', 'Order completed successfully!');
    }
  };

  const statusLabels = {
    pickup: 'Navigate to Restaurant',
    delivering: 'Deliver to Customer',
    completed: 'Delivery Complete',
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Active Delivery</Text>
        <ConnectionStatus />
      </View>

      <MapView
        style={styles.map}
        region={
          location
            ? {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }
            : undefined
        }
        showsUserLocation
        followsUserLocation
      >
        {location && (
          <Marker coordinate={location} title="You" pinColor={colors.secondary} />
        )}
        <Marker coordinate={restaurant} title="Restaurant" pinColor={colors.warning} />
        <Marker coordinate={destination} title="Customer" pinColor={colors.primary} />
        {location && (
          <Polyline
            coordinates={[location, destination]}
            strokeColor={colors.primary}
            strokeWidth={3}
          />
        )}
      </MapView>

      <Card style={styles.statusCard}>
        <Text style={styles.statusLabel}>{statusLabels[deliveryStatus]}</Text>
        <Text style={styles.address}>
          {deliveryStatus === 'pickup'
            ? '789 Food Street (Burger Palace)'
            : '123 Main Street, Apt 4B'}
        </Text>
        {deliveryStatus !== 'completed' && (
          <Button
            title={
              deliveryStatus === 'pickup' ? 'Confirm Pickup' : 'Confirm Delivery'
            }
            onPress={handleStatusUpdate}
            style={styles.btn}
          />
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { ...typography.h2, color: colors.text },
  map: { flex: 1, width },
  statusCard: { margin: spacing.lg, marginTop: 0 },
  statusLabel: { ...typography.h3, color: colors.text },
  address: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.md },
  btn: { marginTop: spacing.sm },
});
