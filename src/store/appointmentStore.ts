import { create } from 'zustand';
import { apiService } from '../services/api';

// Interface matching your backend AppointmentDto
export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  
  // Doctor information
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  doctorRating: number;
  isFavorite: boolean;
  
  // Appointment details
  appointmentDate: string;
  appointmentTime: string;
  duration: string;
  status: string | number;
  type: string;
  
  // Location information
  location: string;
  address: string;
  room: string;
  phone: string;
  
  // Additional information
  notes?: string;
  details?: string;
  price: number;
  
  // Patient information
  patientName: string;
  
  // Completed appointment information
  completedAt?: string;
  reviewSubmitted: boolean;
  reviewRating?: number;
  reviewComment?: string;
  
  // Cancelled appointment information
  cancellationReason?: string;
  cancelledAt?: string;
  
  // Insurance information
  insuranceCovered: boolean;
  insuranceProvider?: string;
  
  // Timestamps
  createdAt: string;
}

interface AppointmentState {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  
  // API methods
  fetchAppointments: (patientId: string) => Promise<void>;
  fetchAppointmentsByStatus: (patientId: string, status: string) => Promise<void>;
  createAppointment: (appointmentData: any) => Promise<void>;
  updateAppointment: (id: string, updates: any) => Promise<void>;
  cancelAppointment: (id: string, reason: string) => Promise<void>;
  rescheduleAppointment: (id: string, newDate: string, newTime: string) => Promise<void>;
  addReview: (id: string, rating: number, comment: string) => Promise<void>;
  completeAppointment: (id: string) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  
  // Helper methods
  getUpcomingAppointments: () => Appointment[];
  getCompletedAppointments: () => Appointment[];
  getCancelledAppointments: () => Appointment[];
  clearError: () => void;
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  appointments: [],
  isLoading: false,
  error: null,

  fetchAppointments: async (patientId: string) => {
    set({ isLoading: true, error: null });
    try {
      const appointments = await apiService.getAppointments(patientId);
      set({ appointments, isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch appointments', isLoading: false });
    }
  },

  fetchAppointmentsByStatus: async (patientId: string, status: string) => {
    set({ isLoading: true, error: null });
    try {
      const appointments = await apiService.getAppointmentsByStatus(patientId, status);
      set({ appointments, isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch appointments', isLoading: false });
    }
  },

  createAppointment: async (appointmentData: any) => {
    set({ isLoading: true, error: null });
    try {
      const newAppointment = await apiService.createAppointment(appointmentData);
      set((state) => ({
        appointments: [...state.appointments, newAppointment],
        isLoading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create appointment', isLoading: false });
    }
  },

  updateAppointment: async (id: string, updates: any) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.updateAppointment(id, updates);
      // Refresh appointments after update
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await get().fetchAppointments(user.id);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update appointment', isLoading: false });
    }
  },

  cancelAppointment: async (id: string, reason: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.cancelAppointment(id, reason);
      // Refresh appointments after cancellation
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await get().fetchAppointments(user.id);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to cancel appointment', isLoading: false });
    }
  },

  rescheduleAppointment: async (id: string, newDate: string, newTime: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.rescheduleAppointment(id, newDate, newTime);
      // Refresh appointments after reschedule
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await get().fetchAppointments(user.id);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to reschedule appointment', isLoading: false });
    }
  },

  addReview: async (id: string, rating: number, comment: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.addReview(id, rating, comment);
      // Refresh appointments after adding review
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await get().fetchAppointments(user.id);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to add review', isLoading: false });
    }
  },

  completeAppointment: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.completeAppointment(id);
      // Refresh appointments after completion
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await get().fetchAppointments(user.id);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to complete appointment', isLoading: false });
    }
  },

  deleteAppointment: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.deleteAppointment(id);
      // Remove from local state
      set((state) => ({
        appointments: state.appointments.filter(apt => apt.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete appointment', isLoading: false });
    }
  },

  // Helper methods
  getUpcomingAppointments: () => {
    return get().appointments.filter(appointment => {
      const status = appointment.status;
      return (typeof status === 'string' && status.toLowerCase() === 'upcoming') || 
             status === '1' || status === 1;
    });
  },

  getCompletedAppointments: () => {
    return get().appointments.filter(appointment => {
      const status = appointment.status;
      return (typeof status === 'string' && status.toLowerCase() === 'completed') ||
             status === '2' || status === 2;
    });
  },

  getCancelledAppointments: () => {
    return get().appointments.filter(appointment => {
      const status = appointment.status;
      return (typeof status === 'string' && status.toLowerCase() === 'cancelled') ||
             status === '3' || status === 3;
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));