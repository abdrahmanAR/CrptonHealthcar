import { apiService, ApiResponse, PaginatedResponse } from './api';

// Doctor Types
export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  specialty: string;
  avatar?: string;
  rating: number;
  reviewCount: number;
  experience: number;
  location: string;
  price: number;
  bio: string;
  education: string[];
  languages: string[];
  availability: DoctorAvailability[];
  isAvailable: boolean;
  isFavorite: boolean;
  createdAt: string;
}

export interface DoctorAvailability {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string; // "09:00"
  endTime: string;   // "17:00"
  isAvailable: boolean;
}

export interface DoctorSearchParams {
  search?: string;
  specialty?: string;
  location?: string;
  minRating?: number;
  maxPrice?: number;
  isAvailable?: boolean;
  sortBy?: 'name' | 'rating' | 'price' | 'experience';
  sortOrder?: 'asc' | 'desc';
  pageNumber?: number;
  pageSize?: number;
}

export interface DoctorReview {
  id: string;
  patientId: string;
  patientName: string;
  patientAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CreateReviewRequest {
  doctorId: string;
  rating: number;
  comment: string;
}

// Doctor Service Class
class DoctorService {
  // Get All Doctors with Pagination and Filters
  async getDoctors(params?: DoctorSearchParams): Promise<PaginatedResponse<Doctor>> {
    try {
      const response = await apiService.get<PaginatedResponse<Doctor>>('/api/doctors', params);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch doctors');
    } catch (error) {
      console.error('Get doctors error:', error);
      throw error;
    }
  }

  // Get Doctor by ID
  async getDoctorById(id: string): Promise<Doctor> {
    try {
      const response = await apiService.get<Doctor>(`/api/doctors/${id}`);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Doctor not found');
    } catch (error) {
      console.error('Get doctor by ID error:', error);
      throw error;
    }
  }

  // Get Featured Doctors
  async getFeaturedDoctors(limit: number = 10): Promise<Doctor[]> {
    try {
      const response = await apiService.get<Doctor[]>('/api/doctors/featured', { limit });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch featured doctors');
    } catch (error) {
      console.error('Get featured doctors error:', error);
      throw error;
    }
  }

  // Get Favorite Doctors
  async getFavoriteDoctors(): Promise<Doctor[]> {
    try {
      const response = await apiService.get<Doctor[]>('/api/doctors/favorites');
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch favorite doctors');
    } catch (error) {
      console.error('Get favorite doctors error:', error);
      throw error;
    }
  }

  // Toggle Favorite Doctor
  async toggleFavorite(doctorId: string): Promise<boolean> {
    try {
      const response = await apiService.post<{ isFavorite: boolean }>(`/api/doctors/${doctorId}/favorite`, {});
      
      if (response.success && response.data) {
        return response.data.isFavorite;
      }
      
      throw new Error(response.message || 'Failed to toggle favorite');
    } catch (error) {
      console.error('Toggle favorite error:', error);
      throw error;
    }
  }

  // Get Doctor Reviews
  async getDoctorReviews(doctorId: string, pageNumber: number = 1, pageSize: number = 10): Promise<PaginatedResponse<DoctorReview>> {
    try {
      const response = await apiService.get<PaginatedResponse<DoctorReview>>(`/api/doctors/${doctorId}/reviews`, {
        pageNumber,
        pageSize
      });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch reviews');
    } catch (error) {
      console.error('Get doctor reviews error:', error);
      throw error;
    }
  }

  // Create Review
  async createReview(reviewData: CreateReviewRequest): Promise<DoctorReview> {
    try {
      const response = await apiService.post<DoctorReview>('/api/reviews', reviewData);
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to create review');
    } catch (error) {
      console.error('Create review error:', error);
      throw error;
    }
  }

  // Get Specialties
  async getSpecialties(): Promise<string[]> {
    try {
      const response = await apiService.get<string[]>('/api/doctors/specialties');
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch specialties');
    } catch (error) {
      console.error('Get specialties error:', error);
      throw error;
    }
  }

  // Get Locations
  async getLocations(): Promise<string[]> {
    try {
      const response = await apiService.get<string[]>('/api/doctors/locations');
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch locations');
    } catch (error) {
      console.error('Get locations error:', error);
      throw error;
    }
  }

  // Search Doctors
  async searchDoctors(query: string): Promise<Doctor[]> {
    try {
      const response = await apiService.get<Doctor[]>('/api/doctors/search', { q: query });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Search failed');
    } catch (error) {
      console.error('Search doctors error:', error);
      throw error;
    }
  }

  // Get Doctor Availability
  async getDoctorAvailability(doctorId: string, date: string): Promise<string[]> {
    try {
      const response = await apiService.get<string[]>(`/api/doctors/${doctorId}/availability`, { date });
      
      if (response.success && response.data) {
        return response.data;
      }
      
      throw new Error(response.message || 'Failed to fetch availability');
    } catch (error) {
      console.error('Get doctor availability error:', error);
      throw error;
    }
  }
}

export const doctorService = new DoctorService();