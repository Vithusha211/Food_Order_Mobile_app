import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../types';
import { MOCK_ADDRESSES } from '../data/mockData';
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
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = '@foodexpress_auth';

const createMockUser = (
  email: string,
  role: UserRole,
  name?: string
): User => ({
  id: `user_${Date.now()}`,
  name: name || email.split('@')[0],
  email,
  phone: '+1 555-0100',
  role,
  avatar: undefined,
  addresses: role === 'customer' ? MOCK_ADDRESSES : undefined,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_STORAGE_KEY).then((stored) => {
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        setUser(parsed);
        socketService.connect(parsed.id, parsed.role);
      }
      setIsLoading(false);
    });
  }, []);

  const login = useCallback(
    async (email: string, _password: string, role: UserRole) => {
      const mockUser = createMockUser(email, role);
      setUser(mockUser);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
      socketService.connect(mockUser.id, mockUser.role);
    },
    []
  );

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      phone: string;
      password: string;
      role: UserRole;
    }) => {
      const mockUser = createMockUser(data.email, data.role, data.name);
      mockUser.phone = data.phone;
      setUser(mockUser);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
      socketService.connect(mockUser.id, mockUser.role);
    },
    []
  );

  const logout = useCallback(async () => {
    socketService.disconnect();
    setUser(null);
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const resetPassword = useCallback(async (_email: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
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
