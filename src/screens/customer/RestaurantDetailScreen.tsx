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
import { MenuItemCard } from '../../components/customer/MenuItemCard';
import { Button } from '../../components/common/Button';
import { useCart } from '../../context';
import { getRestaurantById, getMenuByRestaurant } from '../../data/mockData';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CustomerStackParamList, 'RestaurantDetail'>;

export function RestaurantDetailScreen({ navigation, route }: Props) {
  const { restaurantId } = route.params;
  const restaurant = getRestaurantById(restaurantId);
  const menuItems = getMenuByRestaurant(restaurantId);
  const { items, addItem, updateQuantity, getItemCount, getTotal } = useCart();

  if (!restaurant) {
    return (
      <View style={styles.error}>
        <Text>Restaurant not found</Text>
      </View>
    );
  }

  const getQuantity = (menuItemId: string) =>
    items.find((i) => i.menuItem.id === menuItemId)?.quantity || 0;

  const cartCount = getItemCount();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: restaurant.image }} style={styles.hero} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={styles.name}>{restaurant.name}</Text>
          <Text style={styles.desc}>{restaurant.description}</Text>
          <View style={styles.metaRow}>
            <View style={styles.meta}>
              <Ionicons name="star" size={16} color={colors.star} />
              <Text style={styles.metaText}>{restaurant.rating} ({restaurant.reviewCount})</Text>
            </View>
            <View style={styles.meta}>
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={styles.meta}>
              <Ionicons name="bicycle-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.metaText}>${restaurant.deliveryFee.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.menuTitle}>Menu</Text>
        {menuItems.map((item) => (
          <View key={item.id} style={styles.menuItem}>
            <MenuItemCard
              item={item}
              quantity={getQuantity(item.id)}
              onAdd={() => addItem(item)}
              onRemove={() => updateQuantity(item.id, getQuantity(item.id) - 1)}
            />
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>

      {cartCount > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartCount}>{cartCount} items</Text>
            <Text style={styles.cartTotal}>${getTotal().toFixed(2)}</Text>
          </View>
          <Button
            title="View Cart"
            onPress={() => navigation.navigate('Cart')}
            size="sm"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { width: '100%', height: 220, backgroundColor: colors.border },
  backBtn: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.sm,
  },
  info: { padding: spacing.lg },
  name: { ...typography.h1, color: colors.text },
  desc: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  metaRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...typography.bodySmall, color: colors.textSecondary },
  menuTitle: {
    ...typography.h2,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  menuItem: { paddingHorizontal: spacing.lg },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.text,
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },
  cartCount: { ...typography.caption, color: 'rgba(255,255,255,0.7)' },
  cartTotal: { ...typography.h3, color: colors.textLight },
});
