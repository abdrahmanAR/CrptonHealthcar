import { create } from 'zustand';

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
}

interface DoctorState {
  doctors: Doctor[];
  favorites: Doctor[];
  isLoading: boolean;
  searchQuery: string;
  selectedSpecialty: string;
  setSearchQuery: (query: string) => void;
  setSelectedSpecialty: (specialty: string) => void;
  toggleFavorite: (doctorId: string) => void;
  getDoctorById: (id: string) => Doctor | undefined;
  getFilteredDoctors: () => Doctor[];
}

export const useDoctorStore = create<DoctorState>((set, get) => ({
  doctors: [
    {
      id: '1',
      name: 'Dr. Sarah Johnson',
      specialty: 'Cardiologist',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.8,
      reviewCount: 124,
      experience: '15 years',
      location: 'New York, NY',
      price: 150,
      availability: ['Mon', 'Tue', 'Wed', 'Fri'],
      bio: 'Dr. Sarah Johnson is a board-certified cardiologist with over 15 years of experience treating heart conditions.',
      education: ['MD - Harvard Medical School', 'Residency - Johns Hopkins Hospital'],
      languages: ['English', 'Spanish'],
      isFavorite: true,
    },
    {
      id: '2',
      name: 'Dr. Michael Chen',
      specialty: 'Dermatologist',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.9,
      reviewCount: 89,
      experience: '12 years',
      location: 'Los Angeles, CA',
      price: 120,
      availability: ['Mon', 'Wed', 'Thu', 'Sat'],
      bio: 'Dr. Michael Chen specializes in dermatology with expertise in both medical and cosmetic procedures.',
      education: ['MD - UCLA School of Medicine', 'Residency - Stanford Hospital'],
      languages: ['English', 'Mandarin'],
      isFavorite: false,
    },
    {
      id: '3',
      name: 'Dr. Emily Rodriguez',
      specialty: 'Pediatrician',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.7,
      reviewCount: 156,
      experience: '10 years',
      location: 'Chicago, IL',
      price: 100,
      availability: ['Tue', 'Wed', 'Thu', 'Fri'],
      bio: 'Dr. Emily Rodriguez is a compassionate pediatrician dedicated to providing comprehensive healthcare for children.',
      education: ['MD - University of Chicago', 'Residency - Children\'s Hospital of Philadelphia'],
      languages: ['English', 'Spanish'],
      isFavorite: false,
    },
    {
      id: '4',
      name: 'Dr. David Wilson',
      specialty: 'Orthopedist',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.6,
      reviewCount: 98,
      experience: '18 years',
      location: 'Houston, TX',
      price: 180,
      availability: ['Mon', 'Tue', 'Fri', 'Sat'],
      bio: 'Dr. David Wilson is an orthopedic surgeon specializing in sports medicine and joint replacement.',
      education: ['MD - Baylor College of Medicine', 'Fellowship - Mayo Clinic'],
      languages: ['English'],
      isFavorite: true,
    },
  ],
  favorites: [],
  isLoading: false,
  searchQuery: '',
  selectedSpecialty: '',
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedSpecialty: (specialty) => set({ selectedSpecialty: specialty }),
  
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
    const { doctors, searchQuery, selectedSpecialty } = get();
    return doctors.filter(doctor => {
      const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSpecialty = selectedSpecialty === '' || doctor.specialty === selectedSpecialty;
      return matchesSearch && matchesSpecialty;
    });
  },
}));