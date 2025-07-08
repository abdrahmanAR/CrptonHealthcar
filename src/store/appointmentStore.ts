import { create } from 'zustand';

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  date: Date;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  type: 'video' | 'in-person';
  notes?: string;
  price: number;
}

interface AppointmentState {
  appointments: Appointment[];
  isLoading: boolean;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  cancelAppointment: (id: string) => void;
  getUpcomingAppointments: () => Appointment[];
  getCompletedAppointments: () => Appointment[];
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  appointments: [
    {
      id: '1',
      doctorId: '1',
      doctorName: 'Dr. Sarah Johnson',
      doctorSpecialty: 'Cardiologist',
      doctorAvatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      date: new Date(2024, 0, 25, 10, 0),
      time: '10:00 AM',
      status: 'upcoming',
      type: 'video',
      price: 150,
    },
    {
      id: '2',
      doctorId: '2',
      doctorName: 'Dr. Michael Chen',
      doctorSpecialty: 'Dermatologist',
      doctorAvatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      date: new Date(2024, 0, 20, 14, 30),
      time: '2:30 PM',
      status: 'completed',
      type: 'in-person',
      price: 120,
    },
    {
      id: '3',
      doctorId: '3',
      doctorName: 'Dr. Emily Rodriguez',
      doctorSpecialty: 'Pediatrician',
      doctorAvatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      date: new Date(2024, 1, 15, 9, 0),
      time: '9:00 AM',
      status: 'upcoming',
      type: 'in-person',
      price: 100,
    },
    {
      id: '4',
      doctorId: '4',
      doctorName: 'Dr. David Wilson',
      doctorSpecialty: 'Orthopedist',
      doctorAvatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      date: new Date(2024, 0, 10, 16, 0),
      time: '4:00 PM',
      status: 'cancelled',
      type: 'video',
      price: 180,
    },
    {
      id: '5',
      doctorId: '1',
      doctorName: 'Dr. Sarah Johnson',
      doctorSpecialty: 'Cardiologist',
      doctorAvatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      date: new Date(2023, 11, 15, 11, 30),
      time: '11:30 AM',
      status: 'completed',
      type: 'video',
      price: 150,
    },
  ],
  isLoading: false,
  
  addAppointment: (appointment) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(),
    };
    set((state) => ({
      appointments: [...state.appointments, newAppointment],
    }));
  },
  
  updateAppointment: (id, updates) => {
    set((state) => ({
      appointments: state.appointments.map((appointment) =>
        appointment.id === id ? { ...appointment, ...updates } : appointment
      ),
    }));
  },
  
  cancelAppointment: (id) => {
    set((state) => ({
      appointments: state.appointments.map((appointment) =>
        appointment.id === id ? { ...appointment, status: 'cancelled' as const } : appointment
      ),
    }));
  },
  
  getUpcomingAppointments: () => {
    return get().appointments.filter(appointment => appointment.status === 'upcoming');
  },
  
  getCompletedAppointments: () => {
    return get().appointments.filter(appointment => appointment.status === 'completed');
  },
}));