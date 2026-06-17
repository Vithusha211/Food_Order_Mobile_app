import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OrderStatus } from '../../types';
import { ORDER_STATUS_LABELS, ORDER_STATUS_STEPS, getStatusIndex } from '../../constants/orderStatus';
import { colors, typography, spacing } from '../../theme';

interface OrderStatusTrackerProps {
  status: OrderStatus;
  compact?: boolean;
}

const STATUS_ICONS: Record<OrderStatus, keyof typeof Ionicons.glyphMap> = {
  placed: 'receipt-outline',
  preparing: 'restaurant-outline',
  ready: 'bag-check-outline',
  out_for_delivery: 'bicycle-outline',
  delivered: 'checkmark-circle-outline',
  cancelled: 'close-circle-outline',
};

export function OrderStatusTracker({ status, compact }: OrderStatusTrackerProps) {
  const currentIndex = getStatusIndex(status);
  const steps = status === 'cancelled' ? ['cancelled' as OrderStatus] : ORDER_STATUS_STEPS;

  if (status === 'cancelled') {
    return (
      <View style={styles.cancelled}>
        <Ionicons name="close-circle" size={24} color={colors.error} />
        <Text style={styles.cancelledText}>Order Cancelled</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {ORDER_STATUS_STEPS.map((step, index) => {
        const isActive = index <= currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <View key={step} style={[styles.step, compact && styles.stepCompact]}>
            <View
              style={[
                styles.iconCircle,
                isActive && styles.iconActive,
                isCurrent && styles.iconCurrent,
              ]}
            >
              <Ionicons
                name={STATUS_ICONS[step]}
                size={compact ? 16 : 20}
                color={isActive ? colors.textLight : colors.textSecondary}
              />
            </View>
            {!compact && (
              <Text
                style={[
                  styles.label,
                  isActive && styles.labelActive,
                  isCurrent && styles.labelCurrent,
                ]}
                numberOfLines={2}
              >
                {ORDER_STATUS_LABELS[step]}
              </Text>
            )}
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.line,
                  index < currentIndex && styles.lineActive,
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between' },
  step: { flex: 1, alignItems: 'center', position: 'relative' },
  stepCompact: { flex: 0, minWidth: 40 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  iconActive: { backgroundColor: colors.secondary },
  iconCurrent: { backgroundColor: colors.primary },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    fontSize: 10,
  },
  labelActive: { color: colors.text },
  labelCurrent: { color: colors.primary, fontWeight: '600' },
  line: {
    position: 'absolute',
    top: 20,
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: colors.border,
    zIndex: 0,
  },
  lineActive: { backgroundColor: colors.secondary },
  cancelled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
  },
  cancelledText: { ...typography.body, color: colors.error, fontWeight: '600' },
});
