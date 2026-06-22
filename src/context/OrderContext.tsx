import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { Order, OrderStatus, CartItem, Address, PaymentMethod } from '../types';
import { apiService } from '../services/apiService';
import { socketService } from '../services/socketService';
import { SOCKET_EVENTS } from '../constants/config';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  activeOrder: Order | null;
  placeOrder: (params: {
    items: CartItem[];
    restaurantId: string;
    deliveryAddress: Address;
    paymentMethod: PaymentMethod;
    specialInstructions?: string;
    scheduledFor?: string;
    deliveryFee: number;
    customerId: string;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getOrdersByRestaurant: (restaurantId: string) => Order[];
  getOrdersByCustomer: (customerId: string) => Order[];
  setActiveOrder: (order: Order | null) => void;
  riderLocation: { latitude: number; longitude: number } | null;
  refreshOrders: () => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [riderLocation, setRiderLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const refreshOrders = useCallback(async () => {
    if (!user) return;
    try {
      const { orders: fetched } = await apiService.getOrders();
      setOrders(fetched);
    } catch (err) {
      console.warn('[Orders] Failed to fetch:', err);
    }
  }, [user]);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  useEffect(() => {
    const unsubStatus = socketService.on(
      SOCKET_EVENTS.ORDER_STATUS_UPDATE,
      (data: unknown) => {
        const { orderId, status } = data as { orderId: string; status: OrderStatus };
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
        setActiveOrder((prev) =>
          prev?.id === orderId ? { ...prev, status } : prev
        );
      }
    );

    const unsubLocation = socketService.on(
      SOCKET_EVENTS.RIDER_LOCATION_UPDATE,
      (data: unknown) => {
        const { latitude, longitude } = data as { latitude: number; longitude: number };
        setRiderLocation({ latitude, longitude });
      }
    );

    const unsubNewOrder = socketService.on(SOCKET_EVENTS.NEW_ORDER, (data: unknown) => {
      const order = data as Order;
      setOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev;
        return [order, ...prev];
      });
    });

    return () => {
      unsubStatus();
      unsubLocation();
      unsubNewOrder();
    };
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    setActiveOrder((prev) =>
      prev?.id === orderId ? { ...prev, status } : prev
    );
    apiService.updateOrderStatus(orderId, status).catch((err) => {
      console.warn('[Orders] Status update failed:', err);
    });
  }, []);

  const placeOrder = useCallback(
    async (params: {
      items: CartItem[];
      restaurantId: string;
      deliveryAddress: Address;
      paymentMethod: PaymentMethod;
      specialInstructions?: string;
      scheduledFor?: string;
      deliveryFee: number;
      customerId: string;
    }): Promise<Order> => {
      const { order } = await apiService.createOrder({
        items: params.items,
        restaurantId: params.restaurantId,
        deliveryAddress: params.deliveryAddress,
        paymentMethod: params.paymentMethod,
        specialInstructions: params.specialInstructions,
        scheduledFor: params.scheduledFor,
        deliveryFee: params.deliveryFee,
      });

      setOrders((prev) => [order, ...prev]);
      setActiveOrder(order);
      socketService.joinOrderRoom(order.id);
      return order;
    },
    []
  );

  const getOrdersByRestaurant = useCallback(
    (restaurantId: string) =>
      orders.filter((o) => o.restaurantId === restaurantId),
    [orders]
  );

  const getOrdersByCustomer = useCallback(
    (customerId: string) =>
      orders.filter((o) => o.customerId === customerId),
    [orders]
  );

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeOrder,
        placeOrder,
        updateOrderStatus,
        getOrdersByRestaurant,
        getOrdersByCustomer,
        setActiveOrder,
        riderLocation,
        refreshOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within OrderProvider');
  return context;
}
