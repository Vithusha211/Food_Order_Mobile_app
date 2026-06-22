export type UserRole = 'customer' | 'restaurant' | 'rider';

export type FoodCategory =
  | 'Fast Food'
  | 'Chinese'
  | 'Indian'
  | 'Italian'
  | 'Desserts';

export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'card' | 'wallet';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  addresses?: Address[];
  riderProfile?: RiderProfile;
  restaurantProfile?: RestaurantProfile;
  restaurantId?: string;
  isOnline?: boolean;
  rating?: number;
  completedDeliveries?: number;
}

export interface RiderProfile {
  bikeMake: string;
  bikeModel: string;
  bikePlateNumber: string;
  bikeColor?: string;
  licenseNumber: string;
  licenseExpiry?: string;
}

export interface RestaurantProfile {
  companyName: string;
  businessRegistrationNumber: string;
  companyAddress: string;
  taxId?: string;
  proofDocumentUri?: string;
  proofDocumentName?: string;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
  latitude?: number;
  longitude?: number;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  image: string;
  address: string;
  isOpen: boolean;
  distance?: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  restaurantName: string;
  items: CartItem[];
  status: OrderStatus;
  total: number;
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  deliveryAddress: Address;
  specialInstructions?: string;
  scheduledFor?: string;
  createdAt: string;
  riderId?: string;
  riderLocation?: { latitude: number; longitude: number };
}

export interface Review {
  id: string;
  orderId: string;
  foodRating: number;
  restaurantRating: number;
  deliveryRating: number;
  comment: string;
  createdAt: string;
}

export interface DeliveryRequest {
  id: string;
  orderId: string;
  restaurantName: string;
  customerAddress: string;
  distance: string;
  earnings: number;
  pickupAddress: string;
  status: 'pending' | 'accepted' | 'completed' | 'rejected';
}

export interface RiderEarning {
  id: string;
  orderId: string;
  amount: number;
  date: string;
  restaurantName: string;
}

export interface SalesReport {
  daily: { date: string; revenue: number; orders: number }[];
  monthly: { month: string; revenue: number; orders: number }[];
  bestSelling: { name: string; sold: number; revenue: number }[];
}
