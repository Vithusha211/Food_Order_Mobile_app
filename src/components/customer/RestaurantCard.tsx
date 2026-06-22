import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Restaurant } from '../../types';
import { colors, typography, borderRadius, spacing } from '../../theme';
import { Card } from '../common/Card';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: () => void;
}

export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <Image source={{ uri: restaurant.image }} style={styles.image} />
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.name} numberOfLines={1}>
              {restaurant.name}
            </Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color={colors.star} />
              <Text style={styles.ratingText}>{restaurant.rating}</Text>
            </View>
          </View>
          <Text style={styles.category}>{restaurant.category}</Text>
          <View style={styles.footer}>
            <View style={styles.meta}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
            </View>
            {restaurant.distance && (
              <View style={styles.meta}>
                <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.metaText}>{restaurant.distance}</Text>
              </View>
            )}
            <Text style={styles.fee}>${restaurant.deliveryFee.toFixed(2)} delivery</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden', marginBottom: spacing.md },
  image: { width: '100%', height: 140, backgroundColor: colors.border },
  content: { padding: spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { ...typography.h3, color: colors.text, flex: 1, marginRight: spacing.sm },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { ...typography.bodySmall, fontWeight: '600', color: colors.text },
  category: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...typography.caption, color: colors.textSecondary },
  fee: { ...typography.caption, color: colors.primary, marginLeft: 'auto' },
});
