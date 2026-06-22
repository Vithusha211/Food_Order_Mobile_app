import { NavigatorScreenParams } from '@react-navigation/native';
import { UserRole } from '../types';

export type AuthStackParamList = {
  Welcome: undefined;
  RoleSelect: undefined;
  Login: undefined;
  Register: { role: UserRole };
  RiderRegister: undefined;
  RestaurantRegister: undefined;
  ForgotPassword: undefined;
};

export type CustomerTabParamList = {
  Home: undefined;
  Orders: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type CustomerStackParamList = {
  CustomerTabs: NavigatorScreenParams<CustomerTabParamList>;
  RestaurantDetail: { restaurantId: string };
  Checkout: undefined;
  OrderTracking: { orderId: string };
  Addresses: undefined;
  Review: { orderId: string };
};

export type RestaurantTabParamList = {
  Dashboard: undefined;
  Orders: undefined;
  Menu: undefined;
  Reports: undefined;
  Profile: undefined;
};

export type RiderTabParamList = {
  Dashboard: undefined;
  Requests: undefined;
  ActiveDelivery: undefined;
  Earnings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Customer: NavigatorScreenParams<CustomerStackParamList>;
  Restaurant: NavigatorScreenParams<RestaurantTabParamList>;
  Rider: NavigatorScreenParams<RiderTabParamList>;
};
