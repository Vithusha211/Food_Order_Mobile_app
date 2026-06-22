import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { apiService } from '../../services/apiService';
import { getMenuByRestaurant } from '../../data/mockData';
import { MenuItem } from '../../types';
import { colors, typography, spacing, borderRadius } from '../../theme';

export function MenuManagementScreen() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    apiService.getMyMenu().then((res) => setMenuItems(res.menu)).catch(() => {});
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setEditingItem(null);
    setShowForm(false);
  };

  const handleSave = () => {
    if (!name || !price) {
      Alert.alert('Error', 'Name and price are required');
      return;
    }
    if (editingItem) {
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? { ...item, name, description, price: parseFloat(price), category }
            : item
        )
      );
    } else {
      const newItem: MenuItem = {
        id: `m_${Date.now()}`,
        restaurantId: RESTAURANT_ID,
        name,
        description,
        price: parseFloat(price),
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300',
        category: category || 'Main',
        isAvailable: true,
      };
      setMenuItems((prev) => [...prev, newItem]);
    }
    resetForm();
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price.toString());
    setCategory(item.category);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Item', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setMenuItems((prev) => prev.filter((i) => i.id !== id)) },
    ]);
  };

  const pickImage = async (id: string) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, image: result.assets[0].uri } : item
        )
      );
    }
  };

  return (
    <View style={styles.container}>
      {showForm ? (
        <View style={styles.form}>
          <Text style={styles.formTitle}>{editingItem ? 'Edit Item' : 'Add New Item'}</Text>
          <Input label="Name" value={name} onChangeText={setName} placeholder="Item name" />
          <Input label="Description" value={description} onChangeText={setDescription} placeholder="Description" />
          <Input label="Price" value={price} onChangeText={setPrice} placeholder="0.00" keyboardType="decimal-pad" />
          <Input label="Category" value={category} onChangeText={setCategory} placeholder="e.g. Burgers" />
          <Button title="Save" onPress={handleSave} />
          <Button title="Cancel" variant="ghost" onPress={resetForm} />
        </View>
      ) : (
        <>
          <Button title="+ Add Menu Item" onPress={() => setShowForm(true)} style={styles.addBtn} />
          <FlatList
            data={menuItems}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <TouchableOpacity onPress={() => pickImage(item.id)}>
                  <Image source={{ uri: item.image }} style={styles.image} />
                  <View style={styles.imageOverlay}>
                    <Ionicons name="camera" size={16} color={colors.textLight} />
                  </View>
                </TouchableOpacity>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
                  <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity onPress={() => handleEdit(item)}>
                    <Ionicons name="create-outline" size={22} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item.id)}>
                    <Ionicons name="trash-outline" size={22} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  addBtn: { margin: spacing.lg },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  item: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  image: { width: 64, height: 64, borderRadius: borderRadius.md, backgroundColor: colors.border },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 4,
  },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.body, fontWeight: '600', color: colors.text },
  itemDesc: { ...typography.caption, color: colors.textSecondary },
  itemPrice: { ...typography.bodySmall, color: colors.primary, fontWeight: '700', marginTop: 2 },
  itemActions: { gap: spacing.md },
  form: { padding: spacing.lg },
  formTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.lg },
});
