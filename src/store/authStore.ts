import { create } from 'zustand';

interface RegisterData {
  name: string;
  lastName: string;
  email: string;
  password: string;
}

interface User {
  id: string;
  name: string;
  lastName: string;
  email: string;
  roleUser: number;
  avatar?: string; // Added avatar property
  // يمكنك إضافة المزيد من الحقول حسب الحاجة
}

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  register: (data: RegisterData) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('token'),
  token: localStorage.getItem('token'),
  user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,

  register: async (data) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:5273/api/Auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Registration failed');
      }

      // يمكنك هنا حفظ التوكن أو إعادة التوجيه حسب الحاجة
      console.log('✅ Registration successful:', result.message);
    } catch (error) {
      console.error('❌ Error during registration:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:5273/api/Auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Invalid email or password');
      }

      // حفظ التوكن وبيانات المستخدم
      if (result.token && result.user) {
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        set({ isAuthenticated: true, token: result.token, user: result.user });
      } else {
        throw new Error('No token or user returned from server');
      }
      console.log('✅ Login successful:', result);
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ isAuthenticated: false, token: null, user: null });
      console.error('❌ Error during login:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ isAuthenticated: false, token: null, user: null });
  },
}));