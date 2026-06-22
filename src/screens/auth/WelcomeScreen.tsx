import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>🍔</Text>
        <Text style={styles.title}>FoodExpress</Text>
        <Text style={styles.subtitle}>
          Order food online, track deliveries in real time
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          title="Get Started"
          onPress={() => navigation.navigate('RoleSelect')}
          style={styles.btn}
          textStyle={styles.btnText}
        />
        <Button
          title="I already have an account"
          variant="ghost"
          onPress={() => navigation.navigate('Login')}
          textStyle={styles.loginText}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', padding: spacing.lg },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 80, marginBottom: spacing.md },
  title: { ...typography.h1, color: colors.textLight, fontSize: 36 },
  subtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  actions: { paddingBottom: spacing.xl, gap: spacing.sm },
  btn: { backgroundColor: colors.surface },
  btnText: { color: colors.primary },
  loginText: { color: colors.textLight },
});
