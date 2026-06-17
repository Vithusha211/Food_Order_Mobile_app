import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';
import { CustomerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CustomerStackParamList, 'Review'>;

function StarRating({
  rating,
  onRate,
  label,
}: {
  rating: number;
  onRate: (n: number) => void;
  label: string;
}) {
  return (
    <View style={styles.ratingSection}>
      <Text style={styles.ratingLabel}>{label}</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => onRate(star)}>
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={32}
              color={colors.star}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function ReviewScreen({ navigation }: Props) {
  const [foodRating, setFoodRating] = useState(0);
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (!foodRating || !restaurantRating || !deliveryRating) {
      Alert.alert('Error', 'Please rate all categories');
      return;
    }
    Alert.alert('Thank You!', 'Your review has been submitted', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Rate Your Experience</Text>
      <StarRating rating={foodRating} onRate={setFoodRating} label="Food Quality" />
      <StarRating rating={restaurantRating} onRate={setRestaurantRating} label="Restaurant" />
      <StarRating rating={deliveryRating} onRate={setDeliveryRating} label="Delivery Service" />
      <Input
        label="Comment"
        placeholder="Share your experience..."
        value={comment}
        onChangeText={setComment}
        multiline
        style={{ minHeight: 100, textAlignVertical: 'top' }}
      />
      <Button title="Submit Review" onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.text, marginBottom: spacing.lg },
  ratingSection: { marginBottom: spacing.lg },
  ratingLabel: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  stars: { flexDirection: 'row', gap: spacing.sm },
});
