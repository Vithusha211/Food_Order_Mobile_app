import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { colors, typography, spacing } from '../../theme';

const DAILY_REPORT = [
  { date: 'Mon', revenue: 450, orders: 23 },
  { date: 'Tue', revenue: 520, orders: 28 },
  { date: 'Wed', revenue: 380, orders: 19 },
  { date: 'Thu', revenue: 610, orders: 32 },
  { date: 'Fri', revenue: 780, orders: 41 },
  { date: 'Sat', revenue: 920, orders: 48 },
  { date: 'Sun', revenue: 650, orders: 35 },
];

const MONTHLY_REPORT = [
  { month: 'Jan', revenue: 12500, orders: 650 },
  { month: 'Feb', revenue: 14200, orders: 720 },
  { month: 'Mar', revenue: 15800, orders: 810 },
];

const BEST_SELLING = [
  { name: 'Classic Cheeseburger', sold: 156, revenue: 2026 },
  { name: 'Chicken Wings', sold: 98, revenue: 979 },
  { name: 'Crispy Fries', sold: 210, revenue: 1048 },
];

export function ReportsScreen() {
  const maxDaily = Math.max(...DAILY_REPORT.map((d) => d.revenue));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Sales Reports</Text>

      <Text style={styles.sectionTitle}>Daily Sales (This Week)</Text>
      <Card style={styles.chartCard}>
        <View style={styles.barChart}>
          {DAILY_REPORT.map((day) => (
            <View key={day.date} style={styles.barCol}>
              <View
                style={[
                  styles.bar,
                  { height: (day.revenue / maxDaily) * 120, backgroundColor: colors.primary },
                ]}
              />
              <Text style={styles.barLabel}>{day.date}</Text>
              <Text style={styles.barValue}>${day.revenue}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Monthly Sales</Text>
      {MONTHLY_REPORT.map((month) => (
        <Card key={month.month} style={styles.monthCard}>
          <Text style={styles.monthName}>{month.month}</Text>
          <View style={styles.monthStats}>
            <View>
              <Text style={styles.monthValue}>${month.revenue.toLocaleString()}</Text>
              <Text style={styles.monthLabel}>Revenue</Text>
            </View>
            <View>
              <Text style={styles.monthValue}>{month.orders}</Text>
              <Text style={styles.monthLabel}>Orders</Text>
            </View>
          </View>
        </Card>
      ))}

      <Text style={styles.sectionTitle}>Best Selling Items</Text>
      {BEST_SELLING.map((item, index) => (
        <Card key={item.name} style={styles.bestCard}>
          <Text style={styles.rank}>#{index + 1}</Text>
          <View style={styles.bestInfo}>
            <Text style={styles.bestName}>{item.name}</Text>
            <Text style={styles.bestMeta}>{item.sold} sold · ${item.revenue} revenue</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.text, marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  chartCard: { padding: spacing.md },
  barChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 160 },
  barCol: { alignItems: 'center', flex: 1 },
  bar: { width: 24, borderRadius: 4, minHeight: 4 },
  barLabel: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  barValue: { ...typography.caption, color: colors.text, fontWeight: '600', fontSize: 9 },
  monthCard: { marginBottom: spacing.sm },
  monthName: { ...typography.h3, color: colors.text },
  monthStats: { flexDirection: 'row', justifyContent: 'space-around', marginTop: spacing.sm },
  monthValue: { ...typography.h3, color: colors.primary, textAlign: 'center' },
  monthLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  bestCard: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.md },
  rank: { ...typography.h2, color: colors.primary },
  bestInfo: { flex: 1 },
  bestName: { ...typography.body, fontWeight: '600', color: colors.text },
  bestMeta: { ...typography.caption, color: colors.textSecondary },
});
