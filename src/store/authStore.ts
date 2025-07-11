import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '../services/supabaseService';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

type User = Database['public']['Tables']['users']['Row'];

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'patient' | 'doctor';
  }) => Promise<void>;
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
      
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const authData = await authService.signIn(email, password);
          const user = await authService.getCurrentUser();
          
          set({ 
            user, 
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
      
      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          await authService.signUp(userData.email, userData.password, {
            firstName: userData.firstName,
            lastName: userData.lastName,
            role: userData.role,
          });
          
          // Auto login after registration
          await get().login(userData.email, userData.password);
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
          await authService.signOut();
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
        const currentUser = get().user;
        if (!currentUser) throw new Error('No user logged in');
        
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authService.updateProfile(currentUser.id, userData);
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
        set({ isLoading: true, error: null });
        try {
          const user = await authService.getCurrentUser();
          set({ 
            user, 
            isAuthenticated: !!user, 
            isLoading: false,
            error: null
          });
        } catch (error) {
          console.error('Get current user error:', error);
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          });
        }
      },
      
      clearError: () => {
        set({ error: null });
      },
      
      checkAuthStatus: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          try {
            const user = await authService.getCurrentUser();
            set({ 
              user, 
              isAuthenticated: true,
              error: null
            });
          } catch (error) {
            console.error('Auth check failed:', error);
            set({
              user: null,
              isAuthenticated: false,
              error: null
            });
          }
        } else {
          set({ 
            user: null, 
            isAuthenticated: false,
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

// Listen to auth changes
supabase.auth.onAuthStateChange((event, session) => {
  const { checkAuthStatus } = useAuthStore.getState();
  
  if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
    checkAuthStatus();
  } else if (event === 'SIGNED_OUT') {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      error: null
    });
  }
});