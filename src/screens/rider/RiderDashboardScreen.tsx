import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { colors, typography, spacing } from '../../theme';

export function RiderDashboardScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [todayDeliveries, setTodayDeliveries] = useState(0);
  const [todayEarnings, setTodayEarnings] = useState(0);

  useEffect(() => {
    if (isOnline) {
      setTodayDeliveries(3);
      setTodayEarnings(24.5);
    } else {
      setTodayDeliveries(0);
      setTodayEarnings(0);
    }
  }, [isOnline]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, Rider!</Text>
          <Text style={styles.subtitle}>Delivery Dashboard</Text>
        </View>
        <ConnectionStatus />
      </View>

      <Card style={styles.onlineCard}>
        <View style={styles.onlineRow}>
          <View>
            <Text style={styles.onlineLabel}>Go Online</Text>
            <Text style={styles.onlineDesc}>
              {isOnline ? 'Receiving delivery requests' : 'You are offline'}
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={setIsOnline}
            trackColor={{ false: colors.border, true: colors.secondary }}
            thumbColor={colors.surface}
          />
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Ionicons name="bicycle" size={28} color={colors.primary} />
          <Text style={styles.statValue}>{todayDeliveries}</Text>
          <Text style={styles.statLabel}>Today's Deliveries</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="cash" size={28} color={colors.success} />
          <Text style={styles.statValue}>${todayEarnings.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Today's Earnings</Text>
        </Card>
      </View>

      <Card style={styles.tipCard}>
        <Ionicons name="bulb-outline" size={24} color={colors.warning} />
        <Text style={styles.tipText}>
          Go online to start receiving delivery requests. Your live location will be shared with customers during active deliveries.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg },
  greeting: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  onlineCard: { marginBottom: spacing.lg },
  onlineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  onlineLabel: { ...typography.h3, color: colors.text },
  onlineDesc: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', padding: spacing.md },
  statValue: { ...typography.h2, color: colors.text, marginTop: spacing.sm },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  tipCard: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  tipText: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
});
