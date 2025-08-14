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

    // TODO: Remove //console.log statements in production
    //console.log('apiService: getHeaders called with auth =', auth);
    //console.log('apiService: token exists =', !!token);
    if (token) {
      //console.log('apiService: token length =', token.length);
      //console.log('apiService: token starts with =', token.substring(0, 20) + '...');
    }

    const headers: Record<string, string> = {
      Accept: 'application/json', // اطلب JSON دائماً
    };

    if (json) {
      headers['Content-Type'] = 'application/json';
    }

    if (auth && token) {
      headers['Authorization'] = `Bearer ${token}`;
      //console.log('apiService: Authorization header added');
    } else if (auth && !token) {
      console.warn('apiService: Auth required but no token found');
    }

    //console.log('apiService: final headers =', headers);
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    // TODO: Remove //console.log statements in production
    //console.log('apiService: handleResponse called with status =', response.status);
    
    if (!response.ok) {
      // قد تكون الاستجابة ليست JSON (500 غالباً)
      const text = await response.text().catch(() => '');
      console.error(`API Error: ${response.status} - ${text}`);
      console.error(`API Error URL: ${response.url}`);
      console.error(`API Error Headers:`, Object.fromEntries(response.headers.entries()));
      throw new Error(text || `HTTP error! status: ${response.status}`);
    }
    
    // Log response headers for debugging
    //console.log('apiService: response headers =', Object.fromEntries(response.headers.entries()));
    
    try {
      // First try to get the response as text to see what we're getting
      const responseText = await response.text();
      //console.log('apiService: response text =', responseText);
      
      if (!responseText) {
        //console.log('apiService: Empty response, returning empty object');
        return {} as T;
      }
      
      // Try to parse as JSON
      const data = JSON.parse(responseText);
      //console.log('apiService: response data =', data);
      //console.log('API Response data:', data);
      return data;
    } catch (error) {
      console.error('apiService: Error parsing JSON response:', error);
      // If response is empty or not JSON, return empty object for void methods
      if (response.status === 200) {
        //console.log('apiService: Returning empty object for successful void response');
        return {} as T;
      }
      throw new Error('Invalid JSON response from server');
    }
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
    //console.log('xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx status');
    //console.log(status);
    //console.log('xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx status');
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
  async getDoctorProfile(doctorId: string, patientId?: string): Promise<any> {
    let url = `${API_BASE_URL}/DoctorProfile/${doctorId}`;
    if (patientId) {
      const params = new URLSearchParams({ patientId });
      url += `?${params.toString()}`;
    }
    const response = await fetch(url, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any>(response);
  }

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

  // ===== Doctor Services =====
  async getDoctorServices(doctorId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/DoctorService/ByDoctor/${doctorId}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  // ===== Working Hours =====
  async getWorkingHours(doctorId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/WorkingHour/ByDoctor/${doctorId}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  // ===== Reviews =====
  async getDoctorReviews(doctorId: string, page = 1, pageSize = 20): Promise<any> {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const response = await fetch(`${API_BASE_URL}/Review/ByDoctor/${doctorId}?${params.toString()}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  // ===== Doctor Posts =====
  async getDoctorPosts(doctorId: string, page = 1, pageSize = 20): Promise<any> {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const response = await fetch(`${API_BASE_URL}/DoctorPost/ByDoctor/${doctorId}?${params.toString()}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async likeDoctorPost(postId: string, userId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/DoctorPost/Like/${postId}?userId=${userId}`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async unlikeDoctorPost(postId: string, userId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/DoctorPost/Like/${postId}?userId=${userId}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  async commentOnDoctorPost(postId: string, userId: string, text: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/DoctorPost/Comment/${postId}?userId=${userId}`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify(text),
    });
    return this.handleResponse<any>(response);
  }

  // ===== Follow =====
  async followDoctor(followedId: string, followerId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/Follow/${followedId}?followerId=${followerId}`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async unfollowDoctor(followedId: string, followerId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/Follow/${followedId}?followerId=${followerId}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  async getFollowCounts(userId: string): Promise<{ followersCount: number; followingCount: number }> {
    const response = await fetch(`${API_BASE_URL}/Follow/Counts/${userId}`, {
      headers: this.getHeaders({ auth: false, json: false }),
    });
    return this.handleResponse<{ followersCount: number; followingCount: number }>(response);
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
    // TODO: Remove //console.log statements in production
    //console.log('apiService: getUserFavorites called with patientId =', patientId);
    //console.log('apiService: API_BASE_URL =', API_BASE_URL);
    
    if (!patientId) {
      console.error('apiService: No patientId provided');
      throw new Error('Patient ID is required');
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('apiService: No token found');
      throw new Error('Authentication token is required');
    }
    
    const headers = this.getHeaders({ auth: true, json: false });
    //console.log('apiService: headers =', headers);
    
    const url = `${API_BASE_URL}/Favorite/GetUserFavorites/${patientId}`;
    //console.log('apiService: request URL =', url);
    
    const response = await fetch(url, {
      headers,
    });
    
    //console.log('apiService: response status =', response.status);
    //console.log('apiService: response ok =', response.ok);
    
    return this.handleResponse<any[]>(response);
  }

  async addToFavorites(doctorId: string, patientId: string): Promise<any> {
    if (!patientId || !doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Favorite/AddToFavorites`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({ doctorId, patientId }),
    });
    return this.handleResponse<any>(response);
  }

  async removeFromFavorites(doctorId: string, patientId: string): Promise<any> {
    if (!patientId || !doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Favorite/RemoveFromFavorites/${patientId}/${doctorId}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any>(response);
  }

  async isFavorite(doctorId: string, patientId: string): Promise<{ isFavorite: boolean }> {
    if (!patientId || !doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Favorite/IsFavorite/${patientId}/${doctorId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<{ isFavorite: boolean }>(response);
  }

  async getFavoritesCount(patientId: string): Promise<{ count: number }> {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Favorite/GetFavoritesCount/${patientId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<{ count: number }>(response);
  }

  // ===== Messages =====
  async getUserChats(userId: string): Promise<any[]> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    
    const url = `${API_BASE_URL}/Message/GetUserChats/${userId}`;
    //console.log('API Call - getUserChats URL:', url);
    
    const response = await fetch(url, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  async getChatMessages(patientId: string, doctorId: string): Promise<any[]> {
    if (!patientId || !doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    //console.log('patientId', patientId);
    //console.log('doctorId', doctorId);
    
    const url = `${API_BASE_URL}/Message/GetChatMessages/${patientId}/${doctorId}`;
    //console.log('API Call - getChatMessages URL:', url);
    //console.log('API Call - patientId length:', patientId.length);
    //console.log('API Call - doctorId length:', doctorId.length);
    
    const response = await fetch(url, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<any[]>(response);
  }

  async sendMessage(messageData: {
    patientId: string;
    doctorId: string;
    text: string;
    type?: 'text' | 'image' | 'file';
    fileUrl?: string;
    fileName?: string;
  }): Promise<any> {
    if (!messageData.patientId || !messageData.doctorId || !messageData.text) {
      throw new Error('Patient ID, Doctor ID, and text are required');
    }
    
    const requestBody = {
      patientId: messageData.patientId,
      doctorId: messageData.doctorId,
      text: messageData.text,
      type: messageData.type === 'image' ? 2 : messageData.type === 'file' ? 3 : 1, // Convert to enum values
      fileUrl: messageData.fileUrl,
      fileName: messageData.fileName
    };
    
    //console.log('SendMessage - request body:', requestBody);
    //console.log('SendMessage - JSON stringified:', JSON.stringify(requestBody));
    
    const response = await fetch(`${API_BASE_URL}/Message/SendMessage`, {
      method: 'POST',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify(requestBody),
    });
    return this.handleResponse<any>(response);
  }

  async markAsRead(patientId: string, doctorId: string): Promise<void> {
    if (!patientId || !doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    //console.log('patientId', patientId);
    //console.log('doctorId', doctorId);
    
    const url = `${API_BASE_URL}/Message/MarkAsRead/${patientId}/${doctorId}`;
    //console.log('API Call - markAsRead URL:', url);
    //console.log('API Call - markAsRead patientId length:', patientId.length);
    //console.log('API Call - markAsRead doctorId length:', doctorId.length);
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  async updateMessageStatus(messageId: string, status: 'sent' | 'delivered' | 'read'): Promise<void> {
    if (!messageId) {
      throw new Error('Message ID is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Message/UpdateMessageStatus`, {
      method: 'PUT',
      headers: this.getHeaders({ auth: true, json: true }),
      body: JSON.stringify({
        messageId: messageId,
        status: status === 'sent' ? 1 : status === 'delivered' ? 2 : 3 // Convert to enum values
      }),
    });
    return this.handleResponse<void>(response);
  }

  async deleteMessage(messageId: string): Promise<void> {
    if (!messageId) {
      throw new Error('Message ID is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Message/DeleteMessage/${messageId}`, {
      method: 'DELETE',
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<void>(response);
  }

  async getUnreadCount(userId: string): Promise<number> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    
    const response = await fetch(`${API_BASE_URL}/Message/GetUnreadCount/${userId}`, {
      headers: this.getHeaders({ auth: true, json: false }),
    });
    return this.handleResponse<number>(response);
  }
}

export const apiService = new ApiService();
export const updateUserProfile = (userId: string, updates: any) => apiService.updateUserProfile(userId, updates);
