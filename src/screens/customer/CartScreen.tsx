import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Button } from '../../components/common/Button';
import { useCart } from '../../context';
import { getRestaurantById } from '../../data/mockData';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { CustomerStackParamList, CustomerTabParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CustomerTabParamList, 'Cart'>,
  NativeStackScreenProps<CustomerStackParamList>
>;

export function CartScreen({ navigation }: Props) {
  const {
    items,
    restaurantId,
    updateQuantity,
    removeItem,
    getTotal,
    specialInstructions,
    setSpecialInstructions,
  } = useCart();

  const restaurant = restaurantId ? getRestaurantById(restaurantId) : null;
  const deliveryFee = restaurant?.deliveryFee || 0;
  const subtotal = getTotal();
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="cart-outline" size={64} color={colors.border} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add items from a restaurant to get started</Text>
        <Button title="Browse Restaurants" onPress={() => navigation.navigate('Home')} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {restaurant && (
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
        )}
        {items.map((item) => (
          <View key={item.menuItem.id} style={styles.item}>
            <Image source={{ uri: item.menuItem.image }} style={styles.image} />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.menuItem.name}</Text>
              <Text style={styles.itemPrice}>${item.menuItem.price.toFixed(2)}</Text>
            </View>
            <View style={styles.qtyControl}>
              <TouchableOpacity onPress={() => updateQuantity(item.menuItem.id, item.quantity - 1)}>
                <Ionicons name="remove-circle-outline" size={28} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.qty}>{item.quantity}</Text>
              <TouchableOpacity onPress={() => updateQuantity(item.menuItem.id, item.quantity + 1)}>
                <Ionicons name="add-circle-outline" size={28} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>${deliveryFee.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={`Checkout · $${total.toFixed(2)}`}
          onPress={() => navigation.navigate('Checkout')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  emptyTitle: { ...typography.h2, color: colors.text, marginTop: spacing.md },
  emptyText: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  restaurantName: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  image: { width: 60, height: 60, borderRadius: borderRadius.md, backgroundColor: colors.border },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.body, fontWeight: '600', color: colors.text },
  itemPrice: { ...typography.bodySmall, color: colors.primary, marginTop: 2 },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qty: { ...typography.body, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  summaryLabel: { ...typography.body, color: colors.textSecondary },
  summaryValue: { ...typography.body, color: colors.text },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.xs },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h3, color: colors.primary },
  footer: { padding: spacing.lg, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
