import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem } from '../../types';
import { colors, typography, borderRadius, spacing } from '../../theme';

interface MenuItemCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

export function MenuItemCard({
  item,
  quantity,
  onAdd,
  onRemove,
}: MenuItemCardProps) {
  return (
    <View style={styles.container}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>
      <View style={styles.actions}>
        {quantity > 0 ? (
          <View style={styles.quantityControl}>
            <TouchableOpacity onPress={onRemove} style={styles.qtyBtn}>
              <Ionicons name="remove" size={18} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.qty}>{quantity}</Text>
            <TouchableOpacity onPress={onAdd} style={styles.qtyBtn}>
              <Ionicons name="add" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={onAdd} style={styles.addBtn}>
            <Ionicons name="add" size={22} color={colors.textLight} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.md,
    backgroundColor: colors.border,
  },
  content: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.body, fontWeight: '600', color: colors.text },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  price: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.xs,
  },
  actions: { marginLeft: spacing.sm },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
  },
  qtyBtn: { padding: spacing.xs },
  qty: {
    ...typography.body,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
    color: colors.text,
  },
  addBtn: {
    backgroundColor: colors.primary,
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
