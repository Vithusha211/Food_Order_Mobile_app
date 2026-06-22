import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { RestaurantCard } from '../../components/customer/RestaurantCard';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { apiService } from '../../services/apiService';
import { MOCK_RESTAURANTS } from '../../data/mockData';
import { FOOD_CATEGORIES } from '../../constants/categories';
import { FoodCategory, Restaurant } from '../../types';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { CustomerStackParamList, CustomerTabParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CustomerTabParamList, 'Home'>,
  NativeStackScreenProps<CustomerStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(MOCK_RESTAURANTS);

  useEffect(() => {
    apiService
      .getRestaurants()
      .then(({ restaurants: data }) => setRestaurants(data))
      .catch(() => setRestaurants(MOCK_RESTAURANTS));
  }, []);

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !selectedCategory || r.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory, restaurants]);

  const categoryTabs = useMemo(
    () => [{ id: 'all', label: 'All', value: null as FoodCategory | null }, ...FOOD_CATEGORIES.map((cat) => ({ id: cat, label: cat, value: cat }))],
    []
  );

  const renderCategoryTab = ({ item }: { item: (typeof categoryTabs)[number] }) => {
    const isActive = selectedCategory === item.value;
    return (
      <TouchableOpacity
        style={[styles.categoryChip, isActive && styles.categoryActive]}
        onPress={() => setSelectedCategory(item.value)}
        activeOpacity={0.8}
      >
        <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Deliver to</Text>
          <TouchableOpacity style={styles.location}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={styles.locationText}>123 Main Street, NY</Text>
            <Ionicons name="chevron-down" size={14} color={colors.text} />
          </TouchableOpacity>
        </View>
        <ConnectionStatus />
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={colors.textSecondary}
        />
      </View>

      <View style={styles.categoriesWrapper}>
        <FlatList
          horizontal
          data={categoryTabs}
          keyExtractor={(item) => item.id}
          renderItem={renderCategoryTab}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
          ItemSeparatorComponent={() => <View style={styles.categorySeparator} />}
        />
      </View>

      <Text style={styles.sectionTitle}>Nearby Restaurants</Text>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RestaurantCard
            restaurant={item}
            onPress={() => navigation.navigate('RestaurantDetail', { restaurantId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  greeting: { ...typography.caption, color: colors.textSecondary },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  locationText: { ...typography.body, fontWeight: '600', color: colors.text },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.md - 2 },
  categoriesWrapper: {
    marginTop: spacing.md,
    height: 40,
  },
  categoriesContent: {
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  categorySeparator: { width: spacing.sm },
  categoryChip: {
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: Platform.OS === 'android' ? 18 : 20,
    color: colors.textSecondary,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  categoryTextActive: { color: colors.textLight },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
