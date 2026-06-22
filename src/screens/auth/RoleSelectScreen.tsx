import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserRole } from '../../types';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelect'>;

const ROLES: { role: UserRole; title: string; description: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  {
    role: 'customer',
    title: 'Customer',
    description: 'Browse restaurants, order food & track delivery',
    icon: 'person-outline',
  },
  {
    role: 'restaurant',
    title: 'Restaurant Manager',
    description: 'Manage menu, orders & view sales reports',
    icon: 'storefront-outline',
  },
  {
    role: 'rider',
    title: 'Delivery Rider',
    description: 'Accept deliveries, navigate & earn money',
    icon: 'bicycle-outline',
  },
];

export function RoleSelectScreen({ navigation }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Choose Your Role</Text>
      <Text style={styles.subtitle}>Select how you want to use FoodExpress</Text>
      {ROLES.map((item) => (
        <TouchableOpacity
          key={item.role}
          style={styles.card}
          onPress={() => {
            if (item.role === 'rider') {
              navigation.navigate('RiderRegister');
            } else if (item.role === 'restaurant') {
              navigation.navigate('RestaurantRegister');
            } else {
              navigation.navigate('Register', { role: item.role });
            }
          }}
          activeOpacity={0.8}
        >
          <View style={styles.iconWrap}>
            <Ionicons name={item.icon} size={28} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>{item.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      ))}
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginLink}>
          Already have an account? <Text style={styles.loginBold}>Sign In</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.text, marginTop: spacing.xl },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.md,
    backgroundColor: '#FFF3EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1, marginLeft: spacing.md },
  cardTitle: { ...typography.h3, color: colors.text },
  cardDesc: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  loginLink: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg },
  loginBold: { color: colors.primary, fontWeight: '600' },
});
