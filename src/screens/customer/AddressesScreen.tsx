import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context';
import { Address } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CustomerStackParamList, 'Addresses'>;

export function AddressesScreen({}: Props) {
  const { user, updateProfile } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');

  const addresses = user?.addresses || [];

  const handleAdd = () => {
    if (!label || !street || !city) {
      Alert.alert('Error', 'Please fill required fields');
      return;
    }
    const newAddress: Address = {
      id: `addr_${Date.now()}`,
      label,
      street,
      city,
      zipCode,
      isDefault: addresses.length === 0,
    };
    updateProfile({ addresses: [...addresses, newAddress] });
    setShowForm(false);
    setLabel('');
    setStreet('');
    setCity('');
    setZipCode('');
  };

  const setDefault = (id: string) => {
    updateProfile({
      addresses: addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    });
  };

  const removeAddress = (id: string) => {
    updateProfile({ addresses: addresses.filter((a) => a.id !== id) });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {addresses.map((addr) => (
        <Card key={addr.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.label}>{addr.label}</Text>
            {addr.isDefault && <Text style={styles.defaultBadge}>Default</Text>}
          </View>
          <Text style={styles.address}>{addr.street}</Text>
          <Text style={styles.address}>{addr.city}, {addr.zipCode}</Text>
          <View style={styles.actions}>
            {!addr.isDefault && (
              <TouchableOpacity onPress={() => setDefault(addr.id)}>
                <Text style={styles.actionText}>Set Default</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => removeAddress(addr.id)}>
              <Text style={[styles.actionText, { color: colors.error }]}>Remove</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      {showForm ? (
        <Card style={styles.form}>
          <Input label="Label" placeholder="Home, Work..." value={label} onChangeText={setLabel} />
          <Input label="Street" placeholder="Street address" value={street} onChangeText={setStreet} />
          <Input label="City" placeholder="City" value={city} onChangeText={setCity} />
          <Input label="Zip Code" placeholder="Zip" value={zipCode} onChangeText={setZipCode} />
          <Button title="Save Address" onPress={handleAdd} />
          <Button title="Cancel" variant="ghost" onPress={() => setShowForm(false)} />
        </Card>
      ) : (
        <Button title="+ Add New Address" variant="outline" onPress={() => setShowForm(true)} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  card: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  label: { ...typography.h3, color: colors.text },
  defaultBadge: { ...typography.caption, color: colors.primary, fontWeight: '600', backgroundColor: '#FFF3EE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  address: { ...typography.bodySmall, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  actionText: { ...typography.bodySmall, color: colors.primary, fontWeight: '600' },
  form: { marginTop: spacing.md },
});
