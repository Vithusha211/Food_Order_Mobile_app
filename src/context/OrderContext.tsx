import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { Order, OrderStatus, CartItem, Address, PaymentMethod } from '../types';
import { getRestaurantById } from '../data/mockData';
import { socketService } from '../services/socketService';
import { SOCKET_EVENTS } from '../constants/config';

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
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getOrdersByRestaurant: (restaurantId: string) => Order[];
  getOrdersByCustomer: (customerId: string) => Order[];
  setActiveOrder: (order: Order | null) => void;
  riderLocation: { latitude: number; longitude: number } | null;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const STATUS_FLOW: OrderStatus[] = [
  'placed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
];

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [riderLocation, setRiderLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    const unsubStatus = socketService.on(
      SOCKET_EVENTS.ORDER_STATUS_UPDATE,
      (data: unknown) => {
        const { orderId, status } = data as {
          orderId: string;
          status: OrderStatus;
        };
        updateOrderStatus(orderId, status);
      }
    );

    const unsubLocation = socketService.on(
      SOCKET_EVENTS.RIDER_LOCATION_UPDATE,
      (data: unknown) => {
        const { latitude, longitude } = data as {
          latitude: number;
          longitude: number;
        };
        setRiderLocation({ latitude, longitude });
      }
    );

    return () => {
      unsubStatus();
      unsubLocation();
    };
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      setActiveOrder((prev) =>
        prev?.id === orderId ? { ...prev, status } : prev
      );
      socketService.emit(SOCKET_EVENTS.ORDER_STATUS_UPDATE, {
        orderId,
        status,
      });
    },
    []
  );

  const placeOrder = useCallback(
    (params: {
      items: CartItem[];
      restaurantId: string;
      deliveryAddress: Address;
      paymentMethod: PaymentMethod;
      specialInstructions?: string;
      scheduledFor?: string;
      deliveryFee: number;
      customerId: string;
    }): Order => {
      const restaurant = getRestaurantById(params.restaurantId);
      const total =
        params.items.reduce(
          (sum, i) => sum + i.menuItem.price * i.quantity,
          0
        ) + params.deliveryFee;

      const order: Order = {
        id: `order_${Date.now()}`,
        customerId: params.customerId,
        restaurantId: params.restaurantId,
        restaurantName: restaurant?.name || 'Restaurant',
        items: params.items,
        status: 'placed',
        total,
        deliveryFee: params.deliveryFee,
        paymentMethod: params.paymentMethod,
        deliveryAddress: params.deliveryAddress,
        specialInstructions: params.specialInstructions,
        scheduledFor: params.scheduledFor,
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [order, ...prev]);
      setActiveOrder(order);
      socketService.joinOrderRoom(order.id);
      socketService.emit(SOCKET_EVENTS.NEW_ORDER, order);

      // Simulate real-time status progression for demo
      STATUS_FLOW.slice(1).forEach((status, index) => {
        setTimeout(() => {
          updateOrderStatus(order.id, status);
          if (status === 'out_for_delivery') {
            setRiderLocation({
              latitude: 40.715 + index * 0.002,
              longitude: -74.008 + index * 0.001,
            });
          }
        }, (index + 1) * 8000);
      });

      return order;
    },
    [updateOrderStatus]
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
