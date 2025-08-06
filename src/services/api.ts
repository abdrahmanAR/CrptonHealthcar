const API_BASE_URL = 'http://localhost:5273/api';
import type { Appointment } from '../store/appointmentStore';
type HeaderOpts = {
  auth?: boolean; // هل نرسل Authorization
  json?: boolean; // هل نرسل Content-Type: application/json
};

class ApiService {
  private getHeaders(opts: HeaderOpts = {}): HeadersInit {
    const { auth = true, json = false } = opts;
    const token = localStorage.getItem('token');

    const headers: Record<string, string> = {
      Accept: 'application/json', // اطلب JSON دائماً
    };

    if (json) {
      headers['Content-Type'] = 'application/json';
    }

    if (auth && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      // قد تكون الاستجابة ليست JSON (500 غالباً)
      const text = await response.text().catch(() => '');
      console.error(`API Error: ${response.status} - ${text}`);
      throw new Error(text || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // ===== Appointments =====
  // لو الـ Endpoint لا يحتاج Auth، لا ترسل التوكن:
  async getAppointments(patientId: string): Promise<Appointment[]> {
    const response = await fetch(
      `${API_BASE_URL}/Appointment/GetByPatient/${patientId}`,
      {
        headers: this.getHeaders({ auth: false, json: false }), // <-- لا Auth ولا Content-Type
      }
    );
    return this.handleResponse<Appointment[]>(response);
  }

  async getAppointmentsByStatus(patientId: string, status: string): Promise<Appointment[]> {
    const response = await fetch(
      `${API_BASE_URL}/Appointment/GetByPatientAndStatus/${patientId}/${status}`,
      {
        headers: this.getHeaders({ auth: false, json: false }),
      }
    );
    return this.handleResponse<Appointment[]>(response);
  }

  async createAppointment(appointmentData: any): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Create`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }), // Body JSON → Content-Type
      body: JSON.stringify(appointmentData),
    });
    return this.handleResponse<Appointment>(response);
  }

  async updateAppointment(id: string, updates: any): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Update/${id}`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify(updates),
    });
    return this.handleResponse<void>(response);
  }

  async cancelAppointment(id: string, reason: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Cancel/${id}`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({ reason }),
    });
    return this.handleResponse<void>(response);
  }

  async rescheduleAppointment(id: string, newDate: string, newTime: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Reschedule/${id}`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({ newDate, newTime }),
    });
    return this.handleResponse<void>(response);
  }

  async addReview(id: string, rating: number, comment: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/AddReview/${id}`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({ rating, comment }),
    });
    return this.handleResponse<void>(response);
  }

  async completeAppointment(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Complete/${id}`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  async deleteAppointment(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Appointment/Delete/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  // ===== Auth =====
  async register(data: any): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Auth/register`, {
      method: 'POST',
      headers: this.getHeaders({ auth: false, json: true }),
      body: JSON.stringify(data),
    });
    return this.handleResponse<any>(response);
  }

  async login(email: string, password: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Auth/login`, {
      method: 'POST',
      headers: this.getHeaders({ auth: false, json: true }),
      body: JSON.stringify({ email, password }),
    });
    return this.handleResponse<any>(response);
  }

  // ===== Users/Doctors =====
  async getUserProfile(userId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/User/GetById/${userId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async updateUserProfile(userId: string, updates: any): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/UserControllers/Update/${userId}`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify(updates),
    });
    return this.handleResponse<any>(response);
  }

  async getDoctors(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/UserControllers`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  async getAllUsers(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/UserControllers/all`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }





  async getDoctorById(doctorId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/UserControllers/GetById/${doctorId}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async getDoctorsByLocation(country?: string, city?: string, village?: string): Promise<any[]> {
    let url = `${API_BASE_URL}/UserControllers/doctors`;
    const params = new URLSearchParams();
    
    if (country) params.append('country', country);
    if (city) params.append('city', city);
    if (village) params.append('village', village);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await fetch(url, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  async getDoctorsByGender(gender: string): Promise<any[]> {
    let url = `${API_BASE_URL}/UserControllers/doctors`;
    const params = new URLSearchParams();
    
    if (gender) params.append('gender', gender);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await fetch(url, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }














  
  // ===== Tests =====
  async testApi(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Appointment/test`, {
      headers: this.getHeaders({ auth: false }),
    });
    return this.handleResponse<any>(response);
  }

  async testDatabase(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Appointment/test-database`, {
      headers: this.getHeaders({ auth: false }),
    });
    return this.handleResponse<any>(response);
  }

  // ===== Favorites =====
  async getUserFavorites(patientId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/Favorite/GetUserFavorites/${patientId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  async addToFavorites(doctorId: string, patientId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Favorite/AddToFavorites`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({ doctorId, patientId }),
    });
    return this.handleResponse<any>(response);
  }

  async removeFromFavorites(doctorId: string, patientId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Favorite/RemoveFromFavorites/${patientId}/${doctorId}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async isFavorite(doctorId: string, patientId: string): Promise<{ isFavorite: boolean }> {
    const response = await fetch(`${API_BASE_URL}/Favorite/IsFavorite/${patientId}/${doctorId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<{ isFavorite: boolean }>(response);
  }

  async getFavoritesCount(patientId: string): Promise<{ count: number }> {
    const response = await fetch(`${API_BASE_URL}/Favorite/GetFavoritesCount/${patientId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<{ count: number }>(response);
  }
}

export const apiService = new ApiService();
export const updateUserProfile = (userId: string, updates: any) => apiService.updateUserProfile(userId, updates);
