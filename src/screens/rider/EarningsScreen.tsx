import React from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { RiderEarning } from '../../types';
import { colors, typography, spacing } from '../../theme';

const EARNINGS: RiderEarning[] = [
  { id: 'e1', orderId: 'order_001', amount: 8.5, date: '2026-06-17', restaurantName: 'Burger Palace' },
  { id: 'e2', orderId: 'order_002', amount: 10.0, date: '2026-06-17', restaurantName: 'Dragon Wok' },
  { id: 'e3', orderId: 'order_003', amount: 6.0, date: '2026-06-16', restaurantName: 'Spice Garden' },
  { id: 'e4', orderId: 'order_004', amount: 9.5, date: '2026-06-16', restaurantName: 'Bella Italia' },
  { id: 'e5', orderId: 'order_005', amount: 7.0, date: '2026-06-15', restaurantName: 'Sweet Dreams' },
];

export function EarningsScreen() {
  const totalEarnings = EARNINGS.reduce((sum, e) => sum + e.amount, 0);
  const thisWeek = EARNINGS.filter((e) => e.date >= '2026-06-15').reduce((sum, e) => sum + e.amount, 0);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.summary}>
        <Card style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Earnings</Text>
          <Text style={styles.totalValue}>${totalEarnings.toFixed(2)}</Text>
        </Card>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{EARNINGS.length}</Text>
            <Text style={styles.statLabel}>Deliveries</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>${thisWeek.toFixed(2)}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </Card>
        </View>
      </ScrollView>

      <Text style={styles.sectionTitle}>Earnings History</Text>
      <FlatList
        data={EARNINGS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Card style={styles.earningCard}>
            <View>
              <Text style={styles.restaurant}>{item.restaurantName}</Text>
              <Text style={styles.date}>{item.date} · Order #{item.orderId.slice(-4)}</Text>
            </View>
            <Text style={styles.amount}>+${item.amount.toFixed(2)}</Text>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  summary: { padding: spacing.lg, paddingBottom: 0 },
  totalCard: { alignItems: 'center', padding: spacing.lg, marginBottom: spacing.md },
  totalLabel: { ...typography.body, color: colors.textSecondary },
  totalValue: { ...typography.h1, color: colors.success, fontSize: 36 },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCard: { flex: 1, alignItems: 'center', padding: spacing.md },
  statValue: { ...typography.h2, color: colors.text },
  statLabel: { ...typography.caption, color: colors.textSecondary },
  sectionTitle: { ...typography.h3, color: colors.text, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  earningCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  restaurant: { ...typography.body, fontWeight: '600', color: colors.text },
  date: { ...typography.caption, color: colors.textSecondary },
  amount: { ...typography.h3, color: colors.success },
});
