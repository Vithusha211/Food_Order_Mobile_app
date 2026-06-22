import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole, RiderProfile, RestaurantProfile } from '../types';
import { apiService } from '../services/apiService';
import { socketService } from '../services/socketService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    riderProfile?: RiderProfile;
    restaurantProfile?: RestaurantProfile;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = '@foodexpress_auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        await apiService.init();
        const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (stored && apiService.getToken()) {
          try {
            const { user: me } = await apiService.getMe();
            setUser(me);
            socketService.connect(me.id, me.role);
          } catch {
            await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
            await apiService.setToken(null);
          }
        }
      } finally {
        setIsLoading(false);
      }
    }
    restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    const { user: loggedIn } = await apiService.login(email, password, role);
    setUser(loggedIn);
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedIn));
    socketService.connect(loggedIn.id, loggedIn.role);
  }, []);

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      phone: string;
      password: string;
      role: UserRole;
      riderProfile?: RiderProfile;
      restaurantProfile?: RestaurantProfile;
    }) => {
      const { user: registered } = await apiService.register(data);
      setUser(registered);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(registered));
      socketService.connect(registered.id, registered.role);
    },
    []
  );

  const logout = useCallback(async () => {
    socketService.disconnect();
    setUser(null);
    await apiService.setToken(null);
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      apiService.updateProfile(updates).catch(() => {});
      return updated;
    });
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await apiService.forgotPassword(email);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
