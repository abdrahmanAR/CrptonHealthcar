import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
  console.error('Required variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY');
}

// Only create client if environment variables are available
let supabase: any = null;

if (supabaseUrl && supabaseAnonKey && 
    supabaseUrl !== 'your-supabase-project-url' && 
    supabaseAnonKey !== 'your-supabase-anon-key') {
  
// Create Supabase client
supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});
} else {
  console.warn('Supabase not configured. Using mock client for development.');
  // Create a mock client for development
  supabase = {
    auth: {
      signInWithPassword: () => Promise.reject(new Error('Supabase not configured')),
      signUp: () => Promise.reject(new Error('Supabase not configured')),
      signOut: () => Promise.reject(new Error('Supabase not configured')),
      getUser: () => Promise.reject(new Error('Supabase not configured')),
    }
  };
}

export { supabase };

// Database types (will be generated from your schema)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          first_name: string;
          last_name: string;
          avatar_url?: string;
          role: 'patient' | 'doctor';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          first_name: string;
          last_name: string;
          avatar_url?: string;
          role: 'patient' | 'doctor';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          first_name?: string;
          last_name?: string;
          avatar_url?: string;
          role?: 'patient' | 'doctor';
          updated_at?: string;
        };
      };
      doctors: {
        Row: {
          id: string;
          user_id: string;
          specialty: string;
          experience_years: number;
          rating: number;
          price_per_session: number;
          bio?: string;
          location: string;
          is_available: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          specialty: string;
          experience_years: number;
          rating?: number;
          price_per_session: number;
          bio?: string;
          location: string;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          specialty?: string;
          experience_years?: number;
          rating?: number;
          price_per_session?: number;
          bio?: string;
          location?: string;
          is_available?: boolean;
          updated_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          patient_id: string;
          doctor_id: string;
          appointment_date: string;
          appointment_time: string;
          status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
          type: 'video' | 'in-person' | 'phone';
          notes?: string;
          price: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          doctor_id: string;
          appointment_date: string;
          appointment_time: string;
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
          type: 'video' | 'in-person' | 'phone';
          notes?: string;
          price: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          doctor_id?: string;
          appointment_date?: string;
          appointment_time?: string;
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
          type?: 'video' | 'in-person' | 'phone';
          notes?: string;
          price?: number;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          message: string;
          message_type: 'text' | 'image' | 'file';
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          receiver_id: string;
          message: string;
          message_type?: 'text' | 'image' | 'file';
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          receiver_id?: string;
          message?: string;
          message_type?: 'text' | 'image' | 'file';
          is_read?: boolean;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_role: 'patient' | 'doctor';
      appointment_status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
      appointment_type: 'video' | 'in-person' | 'phone';
      message_type: 'text' | 'image' | 'file';
    };
  };
}