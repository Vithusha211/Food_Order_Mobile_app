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
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'RestaurantRegister'>;

export function RestaurantRegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [taxId, setTaxId] = useState('');
  const [proofDocumentUri, setProofDocumentUri] = useState<string | null>(null);
  const [proofDocumentName, setProofDocumentName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickProofDocument = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library to upload proof.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setProofDocumentUri(asset.uri);
      setProofDocumentName(asset.fileName || 'business_proof.jpg');
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !phone || !password) {
      Alert.alert('Error', 'Please fill in all account fields');
      return;
    }
    if (!companyName || !businessRegistrationNumber || !companyAddress) {
      Alert.alert('Error', 'Please fill in all company details');
      return;
    }
    if (!proofDocumentUri) {
      Alert.alert('Error', 'Please upload proof of business registration');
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
        role: 'restaurant',
        restaurantProfile: {
          companyName,
          businessRegistrationNumber,
          companyAddress,
          taxId: taxId || undefined,
          proofDocumentUri,
          proofDocumentName: proofDocumentName || undefined,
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
        <Text style={styles.title}>Restaurant Registration</Text>
        <Text style={styles.subtitle}>Register your restaurant on FoodExpress</Text>

        <Text style={styles.sectionTitle}>Account Details</Text>
        <Input
          label="Manager Name"
          placeholder="John Doe"
          value={name}
          onChangeText={setName}
          leftIcon={<Ionicons name="person-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Email"
          placeholder="manager@restaurant.com"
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

        <Text style={styles.sectionTitle}>Company Details</Text>
        <Input
          label="Company / Restaurant Name"
          placeholder="Burger Palace LLC"
          value={companyName}
          onChangeText={setCompanyName}
          leftIcon={<Ionicons name="storefront-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Business Registration Number"
          placeholder="BRN-123456789"
          value={businessRegistrationNumber}
          onChangeText={setBusinessRegistrationNumber}
          autoCapitalize="characters"
          leftIcon={<Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Company Address"
          placeholder="123 Main Street, NY"
          value={companyAddress}
          onChangeText={setCompanyAddress}
          leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
        />
        <Input
          label="Tax ID (optional)"
          placeholder="TAX-987654321"
          value={taxId}
          onChangeText={setTaxId}
          autoCapitalize="characters"
          leftIcon={<Ionicons name="receipt-outline" size={20} color={colors.textSecondary} />}
        />

        <Text style={styles.sectionTitle}>Proof of Business</Text>
        <Text style={styles.proofHint}>
          Upload your business license, registration certificate, or tax document
        </Text>
        <TouchableOpacity style={styles.uploadBox} onPress={pickProofDocument} activeOpacity={0.8}>
          {proofDocumentUri ? (
            <View style={styles.uploadPreview}>
              <Image source={{ uri: proofDocumentUri }} style={styles.previewImage} />
              <View style={styles.uploadInfo}>
                <Text style={styles.uploadFileName} numberOfLines={1}>
                  {proofDocumentName}
                </Text>
                <Text style={styles.uploadChange}>Tap to change</Text>
              </View>
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="cloud-upload-outline" size={32} color={colors.primary} />
              <Text style={styles.uploadTitle}>Upload Document</Text>
              <Text style={styles.uploadSubtitle}>JPG or PNG, max 5MB</Text>
            </View>
          )}
        </TouchableOpacity>

        <Button
          title="Create Restaurant Account"
          onPress={handleRegister}
          loading={loading}
          style={styles.btn}
        />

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
  proofHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  uploadTitle: { ...typography.body, fontWeight: '600', color: colors.text },
  uploadSubtitle: { ...typography.caption, color: colors.textSecondary },
  uploadPreview: { flexDirection: 'row', alignItems: 'center', padding: spacing.sm },
  previewImage: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.border,
  },
  uploadInfo: { flex: 1, marginLeft: spacing.md },
  uploadFileName: { ...typography.bodySmall, color: colors.text, fontWeight: '600' },
  uploadChange: { ...typography.caption, color: colors.primary, marginTop: 2 },
  btn: { marginTop: spacing.sm, marginBottom: spacing.lg },
  loginLink: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  loginBold: { color: colors.primary, fontWeight: '600' },
});
