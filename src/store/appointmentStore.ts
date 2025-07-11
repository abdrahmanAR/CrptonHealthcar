import { create } from 'zustand';
import { appointmentService, Appointment, CreateAppointmentRequest, AppointmentSearchParams } from '../services/appointmentService';

interface AppointmentState {
  appointments: Appointment[];
  upcomingAppointments: Appointment[];
  selectedAppointment: Appointment | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  
  // Actions
  fetchAppointments: (params?: AppointmentSearchParams) => Promise<void>;
  fetchUpcomingAppointments: (limit?: number) => Promise<void>;
  fetchAppointmentById: (id: string) => Promise<void>;
  createAppointment: (appointmentData: CreateAppointmentRequest) => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  cancelAppointment: (id: string, reason?: string) => Promise<void>;
  confirmAppointment: (id: string) => Promise<void>;
  rescheduleAppointment: (id: string, newDate: string, newTime: string) => Promise<void>;
  getAppointmentsByDate: (date: string) => Promise<Appointment[]>;
  clearError: () => void;
  clearSelectedAppointment: () => void;
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  appointments: [],
  upcomingAppointments: [],
  selectedAppointment: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  pageNumber: 1,
  pageSize: 10,
  
  fetchAppointments: async (params?: AppointmentSearchParams) => {
    set({ isLoading: true, error: null });
    try {
      const response = await appointmentService.getAppointments(params);
      set({ 
        appointments: response.data,
        totalCount: response.totalCount,
        pageNumber: response.pageNumber,
        pageSize: response.pageSize,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch appointments';
      set({ 
        isLoading: false, 
        error: errorMessage,
        appointments: []
      });
    }
  },
  
  fetchUpcomingAppointments: async (limit = 10) => {
    set({ isLoading: true, error: null });
    try {
      const appointments = await appointmentService.getUpcomingAppointments(limit);
      set({ 
        upcomingAppointments: appointments,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch upcoming appointments';
      set({ 
        isLoading: false, 
        error: errorMessage,
        upcomingAppointments: []
      });
    }
  },
  
  fetchAppointmentById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentService.getAppointmentById(id);
      set({ 
        selectedAppointment: appointment,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Appointment not found';
      set({ 
        isLoading: false, 
        error: errorMessage,
        selectedAppointment: null
      });
    }
  },
  
  createAppointment: async (appointmentData: CreateAppointmentRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newAppointment = await appointmentService.createAppointment(appointmentData);
      set((state) => ({ 
        appointments: [newAppointment, ...state.appointments],
        isLoading: false,
        error: null
      }));
      
      // Refresh upcoming appointments
      get().fetchUpcomingAppointments();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create appointment';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      throw error;
    }
  },
  
  updateAppointment: async (id: string, updates: Partial<Appointment>) => {
    set({ isLoading: true, error: null });
    try {
      const updatedAppointment = await appointmentService.updateAppointment(id, updates);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment.id === id ? updatedAppointment : appointment
        ),
        upcomingAppointments: state.upcomingAppointments.map((appointment) =>
          appointment.id === id ? updatedAppointment : appointment
        ),
        selectedAppointment: state.selectedAppointment?.id === id 
          ? updatedAppointment 
          : state.selectedAppointment,
        isLoading: false,
        error: null
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update appointment';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      throw error;
    }
  },
  
  cancelAppointment: async (id: string, reason?: string) => {
    set({ isLoading: true, error: null });
    try {
      await appointmentService.cancelAppointment(id, reason);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment.id === id ? { ...appointment, status: 'cancelled' as const } : appointment
        ),
        upcomingAppointments: state.upcomingAppointments.filter(
          (appointment) => appointment.id !== id
        ),
        isLoading: false,
        error: null
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel appointment';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      throw error;
    }
  },
  
  confirmAppointment: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await appointmentService.confirmAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment.id === id ? { ...appointment, status: 'confirmed' as const } : appointment
        ),
        upcomingAppointments: state.upcomingAppointments.map((appointment) =>
          appointment.id === id ? { ...appointment, status: 'confirmed' as const } : appointment
        ),
        isLoading: false,
        error: null
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to confirm appointment';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      throw error;
    }
  },
  
  rescheduleAppointment: async (id: string, newDate: string, newTime: string) => {
    set({ isLoading: true, error: null });
    try {
      const rescheduledAppointment = await appointmentService.rescheduleAppointment(id, newDate, newTime);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment.id === id ? rescheduledAppointment : appointment
        ),
        upcomingAppointments: state.upcomingAppointments.map((appointment) =>
          appointment.id === id ? rescheduledAppointment : appointment
        ),
        selectedAppointment: state.selectedAppointment?.id === id 
          ? rescheduledAppointment 
          : state.selectedAppointment,
        isLoading: false,
        error: null
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to reschedule appointment';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      throw error;
    }
  },
  
  getAppointmentsByDate: async (date: string): Promise<Appointment[]> => {
    try {
      const appointments = await appointmentService.getAppointmentsByDate(date);
      return appointments;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch appointments for date';
      set({ error: errorMessage });
      return [];
    }
  },
  
  clearError: () => {
    set({ error: null });
  },
  
  clearSelectedAppointment: () => {
    set({ selectedAppointment: null });
  },
}));