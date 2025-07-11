import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

type Tables = Database['public']['Tables'];
type User = Tables['users']['Row'];
type Doctor = Tables['doctors']['Row'];
type Appointment = Tables['appointments']['Row'];
type Message = Tables['messages']['Row'];

// Auth Service
export class SupabaseAuthService {
  // Sign up
  async signUp(email: string, password: string, userData: {
    firstName: string;
    lastName: string;
    role: 'patient' | 'doctor';
  }) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    if (authData.user) {
      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          first_name: userData.firstName,
          last_name: userData.lastName,
          role: userData.role,
        });

      if (profileError) throw profileError;
    }

    return authData;
  }

  // Sign in
  async signIn(email: string, password: string) {
    if (!supabase || !supabase.auth) {
      throw new Error('Supabase is not properly configured. Please check your environment variables.');
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  }

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;

    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;
      return profile;
    }

    return null;
  }

  // Update profile
  async updateProfile(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// Doctor Service
export class SupabaseDoctorService {
  // Get all doctors
  async getDoctors(filters?: {
    specialty?: string;
    location?: string;
    minRating?: number;
    maxPrice?: number;
  }) {
    let query = supabase
      .from('doctors')
      .select(`
        *,
        users!doctors_user_id_fkey (
          first_name,
          last_name,
          avatar_url
        )
      `);

    if (filters?.specialty) {
      query = query.eq('specialty', filters.specialty);
    }
    if (filters?.location) {
      query = query.eq('location', filters.location);
    }
    if (filters?.minRating) {
      query = query.gte('rating', filters.minRating);
    }
    if (filters?.maxPrice) {
      query = query.lte('price_per_session', filters.maxPrice);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Get doctor by ID
  async getDoctorById(id: string) {
    const { data, error } = await supabase
      .from('doctors')
      .select(`
        *,
        users!doctors_user_id_fkey (
          first_name,
          last_name,
          avatar_url,
          email
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  // Search doctors
  async searchDoctors(query: string) {
    const { data, error } = await supabase
      .from('doctors')
      .select(`
        *,
        users!doctors_user_id_fkey (
          first_name,
          last_name,
          avatar_url
        )
      `)
      .or(`specialty.ilike.%${query}%,users.first_name.ilike.%${query}%,users.last_name.ilike.%${query}%`);

    if (error) throw error;
    return data;
  }
}

// Appointment Service
export class SupabaseAppointmentService {
  // Create appointment
  async createAppointment(appointmentData: Tables['appointments']['Insert']) {
    const { data, error } = await supabase
      .from('appointments')
      .insert(appointmentData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get user appointments
  async getUserAppointments(userId: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        doctors!appointments_doctor_id_fkey (
          *,
          users!doctors_user_id_fkey (
            first_name,
            last_name,
            avatar_url
          )
        )
      `)
      .eq('patient_id', userId)
      .order('appointment_date', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Update appointment
  async updateAppointment(id: string, updates: Tables['appointments']['Update']) {
    const { data, error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Cancel appointment
  async cancelAppointment(id: string) {
    return this.updateAppointment(id, { status: 'cancelled' });
  }
}

// Message Service
export class SupabaseMessageService {
  // Send message
  async sendMessage(messageData: Tables['messages']['Insert']) {
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get conversation messages
  async getConversationMessages(userId1: string, userId2: string) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Mark messages as read
  async markMessagesAsRead(senderId: string, receiverId: string) {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('sender_id', senderId)
      .eq('receiver_id', receiverId);

    if (error) throw error;
  }

  // Subscribe to new messages
  subscribeToMessages(userId: string, callback: (message: Message) => void) {
    return supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${userId}`,
        },
        (payload) => {
          callback(payload.new as Message);
        }
      )
      .subscribe();
  }
}

// Export service instances
export const authService = new SupabaseAuthService();
export const doctorService = new SupabaseDoctorService();
export const appointmentService = new SupabaseAppointmentService();
export const messageService = new SupabaseMessageService();