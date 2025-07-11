import { create } from 'zustand';
import { doctorService, Doctor, DoctorSearchParams } from '../services/doctorService';

interface DoctorState {
  doctors: Doctor[];
  featuredDoctors: Doctor[];
  favoriteDoctors: Doctor[];
  selectedDoctor: Doctor | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedSpecialty: string;
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  
  // Actions
  fetchDoctors: (params?: DoctorSearchParams) => Promise<void>;
  fetchFeaturedDoctors: (limit?: number) => Promise<void>;
  fetchFavoriteDoctors: () => Promise<void>;
  fetchDoctorById: (id: string) => Promise<void>;
  toggleFavorite: (doctorId: string) => Promise<void>;
  searchDoctors: (query: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedSpecialty: (specialty: string) => void;
  clearError: () => void;
  clearSelectedDoctor: () => void;
}

export const useDoctorStore = create<DoctorState>((set, get) => ({
  doctors: [],
  featuredDoctors: [],
  favoriteDoctors: [],
  selectedDoctor: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedSpecialty: '',
  totalCount: 0,
  pageNumber: 1,
  pageSize: 10,
  
  fetchDoctors: async (params?: DoctorSearchParams) => {
    set({ isLoading: true, error: null });
    try {
      const response = await doctorService.getDoctors(params);
      set({ 
        doctors: response.data,
        totalCount: response.totalCount,
        pageNumber: response.pageNumber,
        pageSize: response.pageSize,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch doctors';
      set({ 
        isLoading: false, 
        error: errorMessage,
        doctors: []
      });
    }
  },
  
  fetchFeaturedDoctors: async (limit = 10) => {
    set({ isLoading: true, error: null });
    try {
      const doctors = await doctorService.getFeaturedDoctors(limit);
      set({ 
        featuredDoctors: doctors,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch featured doctors';
      set({ 
        isLoading: false, 
        error: errorMessage,
        featuredDoctors: []
      });
    }
  },
  
  fetchFavoriteDoctors: async () => {
    set({ isLoading: true, error: null });
    try {
      const doctors = await doctorService.getFavoriteDoctors();
      set({ 
        favoriteDoctors: doctors,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch favorite doctors';
      set({ 
        isLoading: false, 
        error: errorMessage,
        favoriteDoctors: []
      });
    }
  },
  
  fetchDoctorById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const doctor = await doctorService.getDoctorById(id);
      set({ 
        selectedDoctor: doctor,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Doctor not found';
      set({ 
        isLoading: false, 
        error: errorMessage,
        selectedDoctor: null
      });
    }
  },
  
  toggleFavorite: async (doctorId: string) => {
    try {
      const isFavorite = await doctorService.toggleFavorite(doctorId);
      
      // Update doctors list
      set((state) => ({
        doctors: state.doctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite } : doctor
        ),
        featuredDoctors: state.featuredDoctors.map((doctor) =>
          doctor.id === doctorId ? { ...doctor, isFavorite } : doctor
        ),
        selectedDoctor: state.selectedDoctor?.id === doctorId 
          ? { ...state.selectedDoctor, isFavorite }
          : state.selectedDoctor
      }));
      
      // Refresh favorite doctors if needed
      if (!isFavorite) {
        get().fetchFavoriteDoctors();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to toggle favorite';
      set({ error: errorMessage });
    }
  },
  
  searchDoctors: async (query: string) => {
    if (!query.trim()) {
      get().fetchDoctors();
      return;
    }
    
    set({ isLoading: true, error: null, searchQuery: query });
    try {
      const doctors = await doctorService.searchDoctors(query);
      set({ 
        doctors,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Search failed';
      set({ 
        isLoading: false, 
        error: errorMessage,
        doctors: []
      });
    }
  },
  
  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },
  
  setSelectedSpecialty: (specialty: string) => {
    set({ selectedSpecialty: specialty });
    // Fetch doctors with the selected specialty
    get().fetchDoctors({ specialty: specialty || undefined });
  },
  
  clearError: () => {
    set({ error: null });
  },
  
  clearSelectedDoctor: () => {
    set({ selectedDoctor: null });
  },
}));