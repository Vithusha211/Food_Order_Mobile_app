import { io, Socket } from 'socket.io-client';
import { SOCKET_URL, SOCKET_EVENTS } from '../constants/config';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<(...args: unknown[]) => void>> = new Map();

  connect(userId: string, role: string): void {
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      query: { userId, role },
    });

    this.socket.on(SOCKET_EVENTS.CONNECT, () => {
      console.log('[Socket] Connected:', this.socket?.id);
    });

    this.socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      console.log('[Socket] Disconnected');
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.listeners.clear();
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  emit(event: string, data?: unknown): void {
    this.socket?.emit(event, data);
  }

  on(event: string, callback: (...args: unknown[]) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    this.socket?.on(event, callback);

    return () => {
      this.listeners.get(event)?.delete(callback);
      this.socket?.off(event, callback);
    };
  }

  joinOrderRoom(orderId: string): void {
    this.emit(SOCKET_EVENTS.JOIN_ORDER_ROOM, { orderId });
  }

  leaveOrderRoom(orderId: string): void {
    this.emit(SOCKET_EVENTS.LEAVE_ORDER_ROOM, { orderId });
  }

  shareRiderLocation(
    orderId: string,
    latitude: number,
    longitude: number
  ): void {
    this.emit(SOCKET_EVENTS.RIDER_SHARE_LOCATION, {
      orderId,
      latitude,
      longitude,
      timestamp: Date.now(),
    });
  }
}

export const socketService = new SocketService();
