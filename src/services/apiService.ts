import { API_BASE_URL } from '../constants/config';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  token?: string;
};

class ApiService {
  private baseUrl = API_BASE_URL;

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, token } = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.warn(`[API] ${endpoint} failed, using mock data:`, error);
      throw error;
    }
  }

  // Auth endpoints (ready for backend integration)
  login(email: string, password: string, token?: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: { email, password },
      token,
    });
  }

  register(data: Record<string, unknown>, token?: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: data,
      token,
    });
  }
}

export const apiService = new ApiService();
