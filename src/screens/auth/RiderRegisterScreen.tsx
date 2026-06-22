import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context';
import { colors, typography, spacing } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'RiderRegister'>;

export function RiderRegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bikeMake, setBikeMake] = useState('');
  const [bikeModel, setBikeModel] = useState('');
  const [bikePlateNumber, setBikePlateNumber] = useState('');
  const [bikeColor, setBikeColor] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password) {
      Alert.alert('Error', 'Please fill in all account fields');
      return;
    }
    if (!bikeMake || !bikeModel || !bikePlateNumber || !licenseNumber) {
      Alert.alert('Error', 'Please fill in bike details and license number');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register({
        name,
        email,
        phone,
        password,
        role: 'rider',
        riderProfile: {
          bikeMake,
          bikeModel,
          bikePlateNumber,
          bikeColor: bikeColor || undefined,
          licenseNumber,
          licenseExpiry: licenseExpiry || undefined,
        },
      });
    } catch {
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Rider Registration</Text>
        <Text style={styles.subtitle}>Create your delivery rider account</Text>

        <Text style={styles.sectionTitle}>Account Details</Text>
        <Input
          label="Full Name"
          placeholder="John Doe"
          value={name}
          onChangeText={setName}
          leftIcon={<Ionicons name="person-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Email"
          placeholder="john@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          leftIcon={<Ionicons name="mail-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Phone"
          placeholder="+1 555-0100"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          leftIcon={<Ionicons name="call-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Password"
          placeholder="Min 6 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Confirm Password"
          placeholder="Re-enter password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
        />

        <Text style={styles.sectionTitle}>Bike Details</Text>
        <Input
          label="Bike Make"
          placeholder="e.g. Honda, Yamaha"
          value={bikeMake}
          onChangeText={setBikeMake}
          leftIcon={<Ionicons name="bicycle-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Bike Model"
          placeholder="e.g. CB150R"
          value={bikeModel}
          onChangeText={setBikeModel}
          leftIcon={<Ionicons name="construct-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Plate / Registration Number"
          placeholder="ABC-1234"
          value={bikePlateNumber}
          onChangeText={setBikePlateNumber}
          autoCapitalize="characters"
          leftIcon={<Ionicons name="card-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Bike Color (optional)"
          placeholder="e.g. Red, Black"
          value={bikeColor}
          onChangeText={setBikeColor}
          leftIcon={<Ionicons name="color-palette-outline" size={20} color={colors.textSecondary} />}
        />

        <Text style={styles.sectionTitle}>Driving License</Text>
        <Input
          label="License Number"
          placeholder="DL-123456789"
          value={licenseNumber}
          onChangeText={setLicenseNumber}
          autoCapitalize="characters"
          leftIcon={<Ionicons name="id-card-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="License Expiry (optional)"
          placeholder="MM/YYYY"
          value={licenseExpiry}
          onChangeText={setLicenseExpiry}
          leftIcon={<Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />}
        />

        <Button title="Create Rider Account" onPress={handleRegister} loading={loading} style={styles.btn} />

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginLink}>
            Already have an account? <Text style={styles.loginBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { ...typography.h1, color: colors.text, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  btn: { marginTop: spacing.sm, marginBottom: spacing.lg },
  loginLink: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  loginBold: { color: colors.primary, fontWeight: '600' },
});
