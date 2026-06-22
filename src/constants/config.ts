import Constants from 'expo-constants';

function getDevServerHost(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as { manifest2?: { extra?: { expoClient?: { hostUri?: string } } } }).manifest2?.extra?.expoClient?.hostUri;

  if (hostUri) {
    return hostUri.split(':')[0];
  }

  return 'localhost';
}

const DEV_HOST = getDevServerHost();
const BACKEND_PORT = 3000;

export const API_BASE_URL = `http://${DEV_HOST}:${BACKEND_PORT}/api`;
export const SOCKET_URL = `http://${DEV_HOST}:${BACKEND_PORT}`;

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
