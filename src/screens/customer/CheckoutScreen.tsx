import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useAuth, useCart, useOrders } from '../../context';
import { apiService } from '../../services/apiService';
import { PaymentMethod, Address, Restaurant } from '../../types';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { CustomerStackParamList, CustomerTabParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<CustomerStackParamList, 'Checkout'>,
  BottomTabScreenProps<CustomerTabParamList>
>;

const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' },
  { id: 'card', label: 'Credit/Debit Card', icon: 'card-outline' },
  { id: 'wallet', label: 'Digital Wallet', icon: 'wallet-outline' },
];

export function CheckoutScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { items, restaurantId, getTotal, specialInstructions, setSpecialInstructions, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(
    user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || null
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [scheduleOrder, setScheduleOrder] = useState(false);
  const [loading, setLoading] = useState(false);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);

  useEffect(() => {
    if (!restaurantId) return;
    apiService.getRestaurant(restaurantId).then((res) => setRestaurant(res.restaurant)).catch(() => {});
  }, [restaurantId]);

  const deliveryFee = restaurant?.deliveryFee || 0;
  const total = getTotal() + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !restaurantId || !user) {
      Alert.alert('Error', 'Please select a delivery address');
      return;
    }
    setLoading(true);
    try {
      const order = await placeOrder({
        items,
        restaurantId,
        deliveryAddress: selectedAddress,
        paymentMethod,
        specialInstructions,
        scheduledFor: scheduleOrder ? new Date(Date.now() + 3600000).toISOString() : undefined,
        deliveryFee,
        customerId: user.id,
      });
      clearCart();
      navigation.replace('OrderTracking', { orderId: order.id });
    } catch {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Delivery Address</Text>
      {user?.addresses?.map((addr) => (
        <TouchableOpacity
          key={addr.id}
          onPress={() => setSelectedAddress(addr)}
        >
          <Card style={[styles.addressCard, selectedAddress?.id === addr.id && styles.addressSelected]}>
            <Ionicons
              name={selectedAddress?.id === addr.id ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={colors.primary}
            />
            <View style={styles.addressInfo}>
              <Text style={styles.addressLabel}>{addr.label}</Text>
              <Text style={styles.addressText}>{addr.street}, {addr.city}</Text>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
      <TouchableOpacity onPress={() => navigation.navigate('Addresses')}>
        <Text style={styles.addAddress}>+ Add new address</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Special Instructions</Text>
      <TextInput
        style={styles.instructions}
        placeholder="e.g. Ring the doorbell, leave at door..."
        value={specialInstructions}
        onChangeText={setSpecialInstructions}
        multiline
        placeholderTextColor={colors.textSecondary}
      />

      <TouchableOpacity
        style={styles.scheduleRow}
        onPress={() => setScheduleOrder(!scheduleOrder)}
      >
        <Ionicons
          name={scheduleOrder ? 'checkbox' : 'square-outline'}
          size={22}
          color={colors.primary}
        />
        <Text style={styles.scheduleText}>Schedule for later (1 hour)</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Payment Method</Text>
      {PAYMENT_METHODS.map((method) => (
        <TouchableOpacity key={method.id} onPress={() => setPaymentMethod(method.id)}>
          <Card style={[styles.paymentCard, paymentMethod === method.id && styles.paymentSelected]}>
            <Ionicons name={method.icon} size={24} color={colors.primary} />
            <Text style={styles.paymentLabel}>{method.label}</Text>
            <Ionicons
              name={paymentMethod === method.id ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={colors.primary}
              style={styles.paymentRadio}
            />
          </Card>
        </TouchableOpacity>
      ))}

      <Card style={styles.totalCard}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Order Total</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>
      </Card>

      <Button title="Place Order" onPress={handlePlaceOrder} loading={loading} style={styles.placeBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  addressCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  addressSelected: { borderWidth: 2, borderColor: colors.primary },
  addressInfo: { flex: 1 },
  addressLabel: { ...typography.body, fontWeight: '600', color: colors.text },
  addressText: { ...typography.caption, color: colors.textSecondary },
  addAddress: { ...typography.bodySmall, color: colors.primary, fontWeight: '600', marginBottom: spacing.md },
  instructions: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...typography.body,
    color: colors.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  scheduleText: { ...typography.body, color: colors.text },
  paymentCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  paymentSelected: { borderWidth: 2, borderColor: colors.primary },
  paymentLabel: { ...typography.body, color: colors.text, flex: 1 },
  paymentRadio: { marginLeft: 'auto' },
  totalCard: { marginTop: spacing.lg },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h2, color: colors.primary },
  placeBtn: { marginTop: spacing.lg },
});
