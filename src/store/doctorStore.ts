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
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedSpecialty: (specialty) => set({ selectedSpecialty: specialty }),
  
  setLocationFilters: (country, city, village) => set({ 
    selectedCountry: country, 
    selectedCity: city, 
    selectedVillage: village 
  }),
  
  clearLocationFilters: () => set({ 
    selectedCountry: '', 
    selectedCity: '', 
    selectedVillage: '' 
  }),
  
  toggleFavorite: (doctorId) => {
    set((state) => ({
      doctors: state.doctors.map((doctor) =>
        doctor.id === doctorId ? { ...doctor, isFavorite: !doctor.isFavorite } : doctor
      ),
    }));
  },
  
  getDoctorById: (id) => {
    return get().doctors.find(doctor => doctor.id === id);
  },
  
  getFilteredDoctors: () => {
    const { doctors, searchQuery, selectedSpecialty, selectedCountry, selectedCity, selectedVillage } = get();
    return doctors.filter(doctor => {
      const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doctor.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doctor.specialization?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSpecialty = selectedSpecialty === '' || doctor.specialty === selectedSpecialty;
      const matchesCountry = selectedCountry === '' || doctor.country === selectedCountry;
      const matchesCity = selectedCity === '' || doctor.city === selectedCity;
      const matchesVillage = selectedVillage === '' || doctor.village === selectedVillage;
      
      return matchesSearch && matchesSpecialty && matchesCountry && matchesCity && matchesVillage;
    });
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
        rating: 4.5, // Default rating
        reviewCount: doctor.connections || 0,
        experience: '5 years', // Default experience
        location: doctor.location || 'Unknown Location',
        price: 150, // Default price
        availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        bio: `Dr. ${doctor.fullName} is a specialized doctor in ${doctor.specialization || 'general medicine'}.`,
        education: ['Medical Degree'],
        languages: ['English', 'Arabic'],
        isFavorite: false,
        // Backend fields
        fullName: doctor.fullName,
        email: doctor.email,
        specialization: doctor.specialization,
        lastLogin: doctor.lastLogin,
        connections: doctor.connections,
                         // Location parsing
        country: doctor.country || 'غير محدد',
        city: doctor.city || 'غير محدد',
        village: doctor.village || 'غير محدد',
        // Gender field
        gender: doctor.gender || 'غير محدد',
      }));
      set({ doctors: transformedDoctors, isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch doctors', isLoading: false });
    }
  },

  // Favorites API Actions
  fetchUserFavorites: async (patientId: string) => {
    set({ isLoading: true, error: null });
    try {
      const favoritesData = await apiService.getUserFavorites(patientId);
      console.log('Favorites data received:', favoritesData);
      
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
      set({ error: error instanceof Error ? error.message : 'Failed to fetch favorites', isLoading: false });
    }
  },

  addToFavorites: async (doctorId: string, patientId: string) => {
    try {
      await apiService.addToFavorites(doctorId, patientId);
      // تحديث حالة الطبيب في القائمة المحلية
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite: true } : doctor
        ),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to add to favorites' });
      throw error;
    }
  },

  removeFromFavorites: async (doctorId: string, patientId: string) => {
    try {
      await apiService.removeFromFavorites(doctorId, patientId);
      // تحديث حالة الطبيب في القائمة المحلية
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite: false } : doctor
        ),
        favorites: state.favorites.filter((doctor) => doctor.id !== doctorId),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to remove from favorites' });
      throw error;
    }
  },

  checkIsFavorite: async (doctorId: string, patientId: string) => {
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
        isFavorite: false,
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
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch doctors by location', isLoading: false });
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