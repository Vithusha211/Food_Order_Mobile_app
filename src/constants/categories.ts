import { FoodCategory } from '../types';

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Fast Food',
  'Chinese',
  'Indian',
  'Italian',
  'Desserts',
];

export const CATEGORY_ICONS: Record<FoodCategory, string> = {
  'Fast Food': 'fast-food-outline',
  Chinese: 'restaurant-outline',
  Indian: 'flame-outline',
  Italian: 'pizza-outline',
  Desserts: 'ice-cream-outline',
};
