import { create } from 'zustand';
import { apiService } from '../services/api';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  experience: string;
  location: string;
  price: number;
  availability: string[];
  bio: string;
  education: string[];
  languages: string[];
  isFavorite: boolean;
  // Backend fields
  fullName?: string;
  email?: string;
  specialization?: string;
  lastLogin?: string;
  connections?: number;
  // Location fields for filtering
  country?: string;
  city?: string;
  village?: string;
  // Gender field
  gender?: string;
}

interface DoctorState {
  doctors: Doctor[];
  favorites: Doctor[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedSpecialty: string;
  // Location filters
  selectedCountry: string;
  selectedCity: string;
  selectedVillage: string;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedSpecialty: (specialty: string) => void;
  setLocationFilters: (country: string, city: string, village: string) => void;
  clearLocationFilters: () => void;
  toggleFavorite: (doctorId: string) => void;
  getDoctorById: (id: string) => Doctor | undefined;
  getFilteredDoctors: () => Doctor[];
  
  // API Actions
  fetchDoctors: () => Promise<void>;
  fetchDoctorsByLocation: (country?: string, city?: string, village?: string) => Promise<void>;
  fetchDoctorById: (id: string) => Promise<Doctor | null>;
  updateDoctorsFavoriteStatus: () => Promise<void>;
  
  // Favorites API Actions
  fetchUserFavorites: (patientId: string) => Promise<void>;
  addToFavorites: (doctorId: string, patientId: string) => Promise<void>;
  removeFromFavorites: (doctorId: string, patientId: string) => Promise<void>;
  checkIsFavorite: (doctorId: string, patientId: string) => Promise<boolean>;
}

export const useDoctorStore = create<DoctorState>((set, get) => ({
  doctors: [],
  favorites: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedSpecialty: '',
  selectedCountry: '',
  selectedCity: '',
  selectedVillage: '',

  // Actions
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedSpecialty: (specialty: string) => set({ selectedSpecialty: specialty }),
  setLocationFilters: (country: string, city: string, village: string) => 
    set({ selectedCountry: country, selectedCity: city, selectedVillage: village }),
  clearLocationFilters: () => set({ selectedCountry: '', selectedCity: '', selectedVillage: '' }),
  
  toggleFavorite: (doctorId: string) => {
    set((state) => ({
      doctors: state.doctors.map((doctor) =>
        doctor.id === doctorId ? { ...doctor, isFavorite: !doctor.isFavorite } : doctor
      ),
    }));
  },

  getDoctorById: (id: string) => {
    const state = get();
    return state.doctors.find((doctor) => doctor.id === id);
  },

  getFilteredDoctors: () => {
    const state = get();
    let filtered = state.doctors;

    // Filter by search query
    if (state.searchQuery) {
      filtered = filtered.filter((doctor) =>
        doctor.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(state.searchQuery.toLowerCase())
      );
    }

    // Filter by specialty
    if (state.selectedSpecialty) {
      filtered = filtered.filter((doctor) => doctor.specialty === state.selectedSpecialty);
    }

    // Filter by location
    if (state.selectedCountry || state.selectedCity || state.selectedVillage) {
      filtered = filtered.filter((doctor) => {
        const countryMatch = !state.selectedCountry || doctor.country === state.selectedCountry;
        const cityMatch = !state.selectedCity || doctor.city === state.selectedCity;
        const villageMatch = !state.selectedVillage || doctor.village === state.selectedVillage;
        return countryMatch && cityMatch && villageMatch;
      });
    }

    return filtered;
  },

  // API Actions
  fetchDoctors: async () => {
    set({ isLoading: true, error: null });
    try {
      const doctorsData = await apiService.getDoctors();
      const transformedDoctors: Doctor[] = doctorsData.map((doctor: any) => ({
        id: doctor.id,
        name: doctor.fullName || `Dr. ${doctor.fullName}`,
        specialty: doctor.specialization || 'General Medicine',
        avatar: doctor.avatar || 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        rating: 4.5,
        reviewCount: doctor.connections || 0,
        experience: '5 years',
        location: doctor.location || 'Unknown Location',
        price: 150,
        availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        bio: `Dr. ${doctor.fullName} is a specialized doctor in ${doctor.specialization || 'general medicine'}.`,
        education: ['Medical Degree'],
        languages: ['English', 'Arabic'],
        isFavorite: false, // سيتم تحديثه لاحقاً
        fullName: doctor.fullName,
        email: doctor.email,
        specialization: doctor.specialization,
        lastLogin: doctor.lastLogin,
        connections: doctor.connections,
        country: doctor.country || 'غير محدد',
        city: doctor.city || 'غير محدد',
        village: doctor.village || 'غير محدد',
        gender: doctor.gender || 'غير محدد',
      }));
      set({ doctors: transformedDoctors, isLoading: false });
      
      // تحديث حالة المفضلة لجميع الأطباء
      await get().updateDoctorsFavoriteStatus();
    } catch (error) {
      console.error('Error fetching doctors:', error);
      let errorMessage = 'Failed to fetch doctors';
      
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          errorMessage = 'انتهت مهلة الطلب - استغرق الخادم وقتاً طويلاً للرد';
        } else if (error.message.includes('Network error')) {
          errorMessage = 'خطأ في الشبكة - لا يمكن الاتصال بالخادم';
        } else if (error.message.includes('500')) {
          errorMessage = 'خطأ في الخادم - يرجى المحاولة لاحقاً';
        } else {
          errorMessage = error.message;
        }
      }
      
      set({ error: errorMessage, isLoading: false });
    }
  },

  // دالة جديدة لتحديث حالة المفضلة لجميع الأطباء
  updateDoctorsFavoriteStatus: async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token || !user.id) {
      //console.log('No token or user ID, skipping favorite status update');
      return;
    }

    try {
      // جلب قائمة المفضلة أولاً
      const favoritesData = await apiService.getUserFavorites(user.id);
      const favoriteDoctorIds = new Set(favoritesData.map((favorite: any) => favorite.doctor.id));
      
      // تحديث حالة المفضلة لجميع الأطباء
      set((state) => ({
        doctors: state.doctors.map((doctor) => ({
          ...doctor,
          isFavorite: favoriteDoctorIds.has(doctor.id)
        }))
      }));
      
      //console.log('Updated favorite status for all doctors');
    } catch (error) {
      console.error('Error updating favorite status:', error);
    }
  },

  // Favorites API Actions
  fetchUserFavorites: async (patientId: string) => {
    // TODO: Remove //console.log statements in production
    //console.log('doctorStore: fetchUserFavorites called with patientId =', patientId);
    
    if (!patientId) {
      console.error('doctorStore: No patientId provided');
      set({ error: 'No patient ID provided', isLoading: false });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      // التحقق من وجود التوكن
      const token = localStorage.getItem('token');
      //console.log('doctorStore: token exists =', !!token);
      
      if (!token) {
        console.error('doctorStore: No token found');
        set({ error: 'Authentication required', isLoading: false });
        return;
      }
      
      const favoritesData = await apiService.getUserFavorites(patientId);
      //console.log('Favorites data received:', favoritesData);
      
      const transformedFavorites: Doctor[] = favoritesData.map((favorite: any) => ({
        id: favorite.doctor.id,
        name: favorite.doctor.fullName || `Dr. ${favorite.doctor.fullName}`,
        specialty: favorite.doctor.specialization || 'General Medicine',
        avatar: favorite.doctor.avatar || 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        rating: 4.5,
        reviewCount: favorite.doctor.connections || 0,
        experience: '5 years',
        location: `${favorite.doctor.city || ''}, ${favorite.doctor.country || ''}`,
        price: 150,
        availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        bio: `Dr. ${favorite.doctor.fullName} is a specialized doctor in ${favorite.doctor.specialization || 'general medicine'}.`,
        education: ['Medical Degree'],
        languages: ['English', 'Arabic'],
        isFavorite: true,
        fullName: favorite.doctor.fullName,
        email: favorite.doctor.email,
        specialization: favorite.doctor.specialization,
        lastLogin: favorite.doctor.lastLogin,
        connections: favorite.doctor.connections,
        country: favorite.doctor.country || 'غير محدد',
        city: favorite.doctor.city || 'غير محدد',
        village: favorite.doctor.village || 'غير محدد',
        gender: favorite.doctor.gender || 'غير محدد',
      }));
      set({ favorites: transformedFavorites, isLoading: false });
    } catch (error) {
      console.error('Error fetching favorites:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch favorites';
      console.error('Error message:', errorMessage);
      set({ error: errorMessage, isLoading: false });
    }
  },

  addToFavorites: async (doctorId: string, patientId: string) => {
    if (!patientId || !localStorage.getItem('token')) {
      throw new Error('Authentication required');
    }
    
    try {
      await apiService.addToFavorites(doctorId, patientId);
      // تحديث حالة الطبيب في القائمة المحلية
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite: true } : doctor
        ),
      }));
      //console.log('Added to favorites:', doctorId);
    } catch (error) {
      console.error('Error adding to favorites:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to add to favorites' });
      throw error;
    }
  },

  removeFromFavorites: async (doctorId: string, patientId: string) => {
    if (!patientId || !localStorage.getItem('token')) {
      throw new Error('Authentication required');
    }
    
    try {
      await apiService.removeFromFavorites(doctorId, patientId);
      // تحديث حالة الطبيب في القائمة المحلية
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite: false } : doctor
        ),
        favorites: state.favorites.filter((doctor) => doctor.id !== doctorId),
      }));
      //console.log('Removed from favorites:', doctorId);
    } catch (error) {
      console.error('Error removing from favorites:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to remove from favorites' });
      throw error;
    }
  },

  checkIsFavorite: async (doctorId: string, patientId: string) => {
    if (!patientId || !doctorId || !localStorage.getItem('token')) {
      console.error('checkIsFavorite: Missing required parameters or token');
      return false;
    }
    
    try {
      const result = await apiService.isFavorite(doctorId, patientId);
      // تحديث حالة الطبيب في القائمة المحلية
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite: result.isFavorite } : doctor
        ),
      }));
      return result.isFavorite;
    } catch (error) {
      console.error('Failed to check favorite status:', error);
      return false;
    }
  },

  fetchDoctorsByLocation: async (country?: string, city?: string, village?: string) => {
    set({ isLoading: true, error: null });
    try {
      const doctorsData = await apiService.getDoctorsByLocation(country, city, village);
      const transformedDoctors: Doctor[] = doctorsData.map((doctor: any) => ({
        id: doctor.id,
        name: doctor.fullName || `Dr. ${doctor.fullName}`,
        specialty: doctor.specialization || 'General Medicine',
        avatar: doctor.avatar || 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        rating: 4.5,
        reviewCount: doctor.connections || 0,
        experience: '5 years',
        location: doctor.location || 'Unknown Location',
        price: 150,
        availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        bio: `Dr. ${doctor.fullName} is a specialized doctor in ${doctor.specialization || 'general medicine'}.`,
        education: ['Medical Degree'],
        languages: ['English', 'Arabic'],
        isFavorite: false, // سيتم تحديثه لاحقاً
        fullName: doctor.fullName,
        email: doctor.email,
        specialization: doctor.specialization,
        lastLogin: doctor.lastLogin,
        connections: doctor.connections,
        country: doctor.country || 'غير محدد',
        city: doctor.city || 'غير محدد',
        village: doctor.village || 'غير محدد',
        gender: doctor.gender || 'غير محدد',
      }));
      set({ doctors: transformedDoctors, isLoading: false });
      
      // تحديث حالة المفضلة لجميع الأطباء
      await get().updateDoctorsFavoriteStatus();
    } catch (error) {
      console.error('Error fetching doctors by location:', error);
      let errorMessage = 'Failed to fetch doctors';
      
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          errorMessage = 'انتهت مهلة الطلب - استغرق الخادم وقتاً طويلاً للرد';
        } else if (error.message.includes('Network error')) {
          errorMessage = 'خطأ في الشبكة - لا يمكن الاتصال بالخادم';
        } else if (error.message.includes('500')) {
          errorMessage = 'خطأ في الخادم - يرجى المحاولة لاحقاً';
        } else {
          errorMessage = error.message;
        }
      }
      
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchDoctorById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const doctorData = await apiService.getDoctorById(id);
      if (!doctorData) {
        set({ isLoading: false, error: 'Doctor not found' });
        return null;
      }
      
      const transformedDoctor: Doctor = {
        id: doctorData.id,
        name: doctorData.fullName || `Dr. ${doctorData.fullName}`,
        specialty: doctorData.specialization || 'General Medicine',
        avatar: doctorData.avatar || 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        rating: 4.5,
        reviewCount: doctorData.connections || 0,
        experience: '5 years',
        location: doctorData.location || 'Unknown Location',
        price: 150,
        availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        bio: `Dr. ${doctorData.fullName} is a specialized doctor in ${doctorData.specialization || 'general medicine'}.`,
        education: ['Medical Degree'],
        languages: ['English', 'Arabic'],
        isFavorite: false,
        fullName: doctorData.fullName,
        email: doctorData.email,
        specialization: doctorData.specialization,
        lastLogin: doctorData.lastLogin,
        connections: doctorData.connections,
        country: doctorData.country || 'غير محدد',
        city: doctorData.city || 'غير محدد',
        village: doctorData.village || 'غير محدد',
        gender: doctorData.gender || 'غير محدد',
      };
      
      set({ isLoading: false });
      return transformedDoctor;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch doctor', isLoading: false });
      return null;
    }
  },
}));