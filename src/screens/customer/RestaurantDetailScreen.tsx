import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MenuItemCard } from '../../components/customer/MenuItemCard';
import { Button } from '../../components/common/Button';
import { useCart } from '../../context';
import { apiService } from '../../services/apiService';
import { getRestaurantById, getMenuByRestaurant } from '../../data/mockData';
import { MenuItem, Restaurant } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CustomerStackParamList, 'RestaurantDetail'>;

export function RestaurantDetailScreen({ navigation, route }: Props) {
  const { restaurantId } = route.params;
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { items, addItem, updateQuantity, getItemCount, getTotal } = useCart();

  useEffect(() => {
    async function load() {
      try {
        const [restRes, menuRes] = await Promise.all([
          apiService.getRestaurant(restaurantId),
          apiService.getRestaurantMenu(restaurantId),
        ]);
        setRestaurant(restRes.restaurant);
        setMenuItems(menuRes.menu);
      } catch {
        setRestaurant(getRestaurantById(restaurantId) ?? null);
        setMenuItems(getMenuByRestaurant(restaurantId));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [restaurantId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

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
          <View style={styles.meta}>
            <Ionicons name="star" size={16} color={colors.star} />
            <Text style={styles.metaText}>
              {restaurant.rating} ({restaurant.reviewCount})
            </Text>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
            <Ionicons name="bicycle-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>${restaurant.deliveryFee.toFixed(2)}</Text>
          </View>
        </View>

        <Text style={styles.menuTitle}>Menu</Text>
        <View style={styles.menuList}>
          {menuItems.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              quantity={getQuantity(item.id)}
              onAdd={() => addItem(item, restaurant.id)}
              onRemove={() => updateQuantity(item.id, getQuantity(item.id) - 1)}
            />
          ))}
        </View>
      </ScrollView>

      {cartCount > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartCount}>{cartCount} items</Text>
            <Text style={styles.cartTotal}>${getTotal().toFixed(2)}</Text>
          </View>
          <Button
            title="View Cart"
            onPress={() => navigation.navigate('CustomerTabs', { screen: 'Cart' })}
            size="sm"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { width: '100%', height: 220 },
  backBtn: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: spacing.lg },
  name: { ...typography.h2, color: colors.text },
  desc: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    flexWrap: 'wrap',
  },
  metaText: { ...typography.caption, color: colors.textSecondary, marginRight: spacing.sm },
  menuTitle: {
    ...typography.h3,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  menuList: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.text,
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },
  cartCount: { ...typography.caption, color: colors.textLight },
  cartTotal: { ...typography.h3, color: colors.textLight },
});
