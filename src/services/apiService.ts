import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/config';
import {
  Address,
  DeliveryRequest,
  MenuItem,
  Order,
  Restaurant,
  RiderEarning,
  User,
} from '../types';

const TOKEN_KEY = '@foodexpress_token';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  auth?: boolean;
};

class ApiService {
  private baseUrl = API_BASE_URL;
  private token: string | null = null;

  async init() {
    this.token = await AsyncStorage.getItem(TOKEN_KEY);
  }

  async setToken(token: string | null) {
    this.token = token;
    if (token) {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  }

  getToken() {
    return this.token;
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, auth = true } = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (auth && this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }
    return data as T;
  }

  // Auth
  async login(email: string, password: string, role: string) {
    const res = await this.request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password, role },
      auth: false,
    });
    await this.setToken(res.token);
    return res;
  }

  async register(data: Record<string, unknown>) {
    const res = await this.request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: data,
      auth: false,
    });
    await this.setToken(res.token);
    return res;
  }

  async getMe() {
    return this.request<{ user: User }>('/auth/me');
  }

  async forgotPassword(email: string) {
    return this.request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    });
  }

  // Users
  async updateProfile(updates: Partial<User>) {
    return this.request<{ user: User }>('/users/me', { method: 'PATCH', body: updates });
  }

  async getAddresses() {
    return this.request<{ addresses: Address[] }>('/users/me/addresses');
  }

  async addAddress(address: Omit<Address, 'id'>) {
    return this.request<{ addresses: Address[] }>('/users/me/addresses', {
      method: 'POST',
      body: address,
    });
  }

  // Restaurants
  async getRestaurants(params?: { category?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return this.request<{ restaurants: Restaurant[] }>(
      `/restaurants${qs ? `?${qs}` : ''}`,
      { auth: false }
    );
  }

  async getRestaurant(id: string) {
    return this.request<{ restaurant: Restaurant }>(`/restaurants/${id}`, { auth: false });
  }

  async getRestaurantMenu(id: string) {
    return this.request<{ menu: MenuItem[] }>(`/restaurants/${id}/menu`, { auth: false });
  }

  async getMyRestaurant() {
    return this.request<{ restaurant: Restaurant }>('/restaurants/me/profile');
  }

  async getMyMenu() {
    return this.request<{ menu: MenuItem[] }>('/restaurants/me/menu');
  }

  async addMenuItem(item: Partial<MenuItem>) {
    return this.request<{ item: MenuItem }>('/restaurants/me/menu', {
      method: 'POST',
      body: item,
    });
  }

  async updateMenuItem(itemId: string, updates: Partial<MenuItem>) {
    return this.request<{ item: MenuItem }>(`/restaurants/me/menu/${itemId}`, {
      method: 'PATCH',
      body: updates,
    });
  }

  async deleteMenuItem(itemId: string) {
    return this.request<{ message: string }>(`/restaurants/me/menu/${itemId}`, {
      method: 'DELETE',
    });
  }

  async getRestaurantOrders() {
    return this.request<{ orders: Order[] }>('/restaurants/me/orders');
  }

  async updateRestaurantOrderStatus(orderId: string, status: string) {
    return this.request<{ order: Order }>(`/restaurants/me/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
    });
  }

  async getReports() {
    return this.request<{ report: unknown }>('/restaurants/me/reports');
  }

  // Orders
  async createOrder(data: {
    items: unknown[];
    restaurantId: string;
    deliveryAddress: Address;
    paymentMethod: string;
    specialInstructions?: string;
    scheduledFor?: string;
    deliveryFee: number;
  }) {
    return this.request<{ order: Order }>('/orders', { method: 'POST', body: data });
  }

  async getOrders() {
    return this.request<{ orders: Order[] }>('/orders');
  }

  async getOrder(id: string) {
    return this.request<{ order: Order }>(`/orders/${id}`);
  }

  async updateOrderStatus(orderId: string, status: string) {
    return this.request<{ order: Order }>(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
    });
  }

  async addReview(orderId: string, review: {
    foodRating: number;
    restaurantRating: number;
    deliveryRating: number;
    comment: string;
  }) {
    return this.request<{ review: unknown }>(`/orders/${orderId}/reviews`, {
      method: 'POST',
      body: review,
    });
  }

  // Riders
  async updateRiderStatus(isOnline: boolean) {
    return this.request<{ isOnline: boolean }>('/riders/me/status', {
      method: 'PATCH',
      body: { isOnline },
    });
  }

  async getDeliveryRequests() {
    return this.request<{ requests: DeliveryRequest[] }>('/riders/me/delivery-requests');
  }

  async acceptDeliveryRequest(id: string) {
    return this.request<{ order: Order }>(`/riders/me/delivery-requests/${id}/accept`, {
      method: 'POST',
    });
  }

  async getActiveDelivery() {
    return this.request<{ order: Order | null }>('/riders/me/active-delivery');
  }

  async completeDelivery() {
    return this.request<{ order: Order }>('/riders/me/active-delivery/complete', {
      method: 'PATCH',
    });
  }

  async getEarnings() {
    return this.request<{ earnings: RiderEarning[]; total: number }>('/riders/me/earnings');
  }

  async getRiderStats() {
    return this.request<{ stats: unknown }>('/riders/me/stats');
  }
}

export const apiService = new ApiService();
