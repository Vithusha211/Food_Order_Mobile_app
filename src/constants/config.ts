// Update this URL when the backend is running
export const API_BASE_URL = 'http://localhost:3000/api';
export const SOCKET_URL = 'http://localhost:3000';

export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ORDER_STATUS_UPDATE: 'order:status_update',
  RIDER_LOCATION_UPDATE: 'rider:location_update',
  NEW_ORDER: 'order:new',
  DELIVERY_REQUEST: 'delivery:request',
  JOIN_ORDER_ROOM: 'order:join',
  LEAVE_ORDER_ROOM: 'order:leave',
  RIDER_SHARE_LOCATION: 'rider:share_location',
} as const;
