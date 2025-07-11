import { apiService, ApiResponse, PaginatedResponse } from './api';

// Appointment Types
export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar?: string;
  appointmentDate: string; // ISO date string
  appointmentTime: string; // "10:00"
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  type: 'video' | 'in-person' | 'phone';
  notes?: string;
  price: number;
  duration: number; // in minutes
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentRequest {
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  type: 'video' | 'in-person' | 'phone';
  notes?: string;
}

export interface UpdateAppointmentRequest {
  appointmentDate?: string;
  appointmentTime?: string;
  type?: 'video' | 'in-person' | 'phone';
  notes?: string;
}

export interface AppointmentSearchParams {
  status?: string;
  type?: string;
  doctorId?: string;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface AppointmentStats {
  total: number;
  scheduled: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  upcoming: number;
}

// Appointment Service Class
class AppointmentService {
  // Get All Appointments with Pagination and Filters
  async getAppointments(params?: AppointmentSearchParams): Promise<PaginatedResponse<Appointment>> {
    try {
      const response = await apiService.get<PaginatedResponse<Appointment>>('/api/appointments', params);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch appointments');
    } catch (error) {
      console.error('Get appointments error:', error);
      throw error;
    }
  }

  // Get Appointment by ID
  async getAppointmentById(id: string): Promise<Appointment> {
    try {
      const response = await apiService.get<Appointment>(`/api/appointments/${id}`);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Appointment not found');
    } catch (error) {
      console.error('Get appointment by ID error:', error);
      throw error;
    }
  }

  // Create New Appointment
  async createAppointment(appointmentData: CreateAppointmentRequest): Promise<Appointment> {
    try {
      const response = await apiService.post<Appointment>('/api/appointments', appointmentData);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to create appointment');
    } catch (error) {
      console.error('Create appointment error:', error);
      throw error;
    }
  }

  // Update Appointment
  async updateAppointment(id: string, appointmentData: UpdateAppointmentRequest): Promise<Appointment> {
    try {
      const response = await apiService.put<Appointment>(`/api/appointments/${id}`, appointmentData);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to update appointment');
    } catch (error) {
      console.error('Update appointment error:', error);
      throw error;
    }
  }

  // Cancel Appointment
  async cancelAppointment(id: string, reason?: string): Promise<void> {
    try {
      const response = await apiService.post(`/api/appointments/${id}/cancel`, { reason });
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to cancel appointment');
      }
    } catch (error) {
      console.error('Cancel appointment error:', error);
      throw error;
    }
  }

  // Confirm Appointment
  async confirmAppointment(id: string): Promise<void> {
    try {
      const response = await apiService.post(`/api/appointments/${id}/confirm`, {});
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to confirm appointment');
      }
    } catch (error) {
      console.error('Confirm appointment error:', error);
      throw error;
    }
  }

  // Reschedule Appointment
  async rescheduleAppointment(id: string, newDate: string, newTime: string): Promise<Appointment> {
    try {
      const response = await apiService.post<Appointment>(`/api/appointments/${id}/reschedule`, {
        appointmentDate: newDate,
        appointmentTime: newTime
      });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to reschedule appointment');
    } catch (error) {
      console.error('Reschedule appointment error:', error);
      throw error;
    }
  }

  // Get Upcoming Appointments
  async getUpcomingAppointments(limit: number = 10): Promise<Appointment[]> {
    try {
      const response = await apiService.get<Appointment[]>('/api/appointments/upcoming', { limit });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch upcoming appointments');
    } catch (error) {
      console.error('Get upcoming appointments error:', error);
      throw error;
    }
  }

  // Get Appointments by Date
  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    try {
      const response = await apiService.get<Appointment[]>('/api/appointments/by-date', { date });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch appointments for date');
    } catch (error) {
      console.error('Get appointments by date error:', error);
      throw error;
    }
  }

  // Get Appointment Statistics
  async getAppointmentStats(): Promise<AppointmentStats> {
    try {
      const response = await apiService.get<AppointmentStats>('/api/appointments/stats');
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch appointment statistics');
    } catch (error) {
      console.error('Get appointment stats error:', error);
      throw error;
    }
  }

  // Get Available Time Slots
  async getAvailableTimeSlots(doctorId: string, date: string): Promise<string[]> {
    try {
      const response = await apiService.get<string[]>('/api/appointments/available-slots', {
        doctorId,
        date
      });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch available time slots');
    } catch (error) {
      console.error('Get available time slots error:', error);
      throw error;
    }
  }

  // Check Appointment Conflicts
  async checkAppointmentConflict(doctorId: string, date: string, time: string): Promise<boolean> {
    try {
      const response = await apiService.get<{ hasConflict: boolean }>('/api/appointments/check-conflict', {
        doctorId,
        date,
        time
      });
      
      if (response.success && response.data) {
        return response.data.hasConflict;
      }
      
      throw new Error(response.message || 'Failed to check appointment conflict');
    } catch (error) {
      console.error('Check appointment conflict error:', error);
      throw error;
    }
  }
}

export const appointmentService = new AppointmentService();