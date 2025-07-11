import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService, User, LoginRequest, RegisterRequest } from '../services/authService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      
      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          const authResponse = await authService.login(credentials);
          set({ 
            user: authResponse.user, 
            isAuthenticated: true, 
            isLoading: false,
            error: null
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
            isAuthenticated: false,
            user: null
          });
          throw error;
        }
      },
      
      register: async (userData: RegisterRequest) => {
        set({ isLoading: true, error: null });
        try {
          const authResponse = await authService.register(userData);
          set({ 
            user: authResponse.user, 
            isAuthenticated: true, 
            isLoading: false,
            error: null
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Registration failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
            isAuthenticated: false,
            user: null
          });
          throw error;
        }
      },
      
      logout: async () => {
        set({ isLoading: true });
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({ 
            user: null, 
            isAuthenticated: false, 
            isLoading: false,
            error: null
          });
        }
      },
      
      updateUser: async (userData: Partial<User>) => {
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authService.updateProfile(userData);
          set({ 
            user: updatedUser, 
            isLoading: false,
            error: null
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
          set({ 
            isLoading: false, 
            error: errorMessage
          });
          throw error;
        }
      },
      
      getCurrentUser: async () => {
        if (!authService.isAuthenticated()) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        set({ isLoading: true, error: null });
        try {
          const user = await authService.getCurrentUser();
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false,
            error: null
          });
        } catch (error) {
          console.error('Get current user error:', error);
          // If token is invalid, logout
          await get().logout();
        }
      },
      
      clearError: () => {
        set({ error: null });
      },
      
      checkAuthStatus: async () => {
        const token = authService.getToken();
        const user = authService.getUser();
        
        if (!token || !user) {
          set({ isAuthenticated: false, user: null });
          return;
        }
        
        if (authService.isTokenExpired()) {
          try {
            await authService.refreshToken();
            await get().getCurrentUser();
          } catch (error) {
            console.error('Token refresh failed:', error);
            await get().logout();
          }
        } else {
          set({ 
            user, 
            isAuthenticated: true,
            error: null
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);