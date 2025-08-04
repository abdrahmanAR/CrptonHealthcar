import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Avatar,
  Button,
  IconButton,
  Chip,
  AppBar,
  Toolbar,
  Rating,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppointmentStore } from '../../store/appointmentStore';
import { 
  ArrowLeft, 
  Star,
  Heart,
  Clock,
  MapPin,
  Calendar,
  Phone,
} from 'lucide-react';

export const AppointmentsList: React.FC = () => {
  const navigate = useNavigate();
  const { 
    appointments, 
    getUpcomingAppointments,
    getCompletedAppointments 
  } = useAppointmentStore();
  
  const [activeTab, setActiveTab] = useState('Complete');

  const completedAppointments = getCompletedAppointments();
  const upcomingAppointments = getUpcomingAppointments();
  const cancelledAppointments = appointments.filter(apt => apt.status === 'cancelled');

  // Sample data matching the image
  const appointmentData = [
    {
      id: '1',
      doctorName: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      isFavorite: true,
      status: 'completed'
    },
    {
      id: '2',
      doctorName: 'Dr. Alexander Bennett, Ph.D.',
      specialty: 'Dermato-Genetics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.5,
      isFavorite: false,
      status: 'completed'
    },
    {
      id: '3',
      doctorName: 'Dr. Sophia Martinez, Ph.D.',
      specialty: 'Cosmetic Bioengineering',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      isFavorite: false,
      status: 'completed'
    },
    {
      id: '4',
      doctorName: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      isFavorite: true,
      status: 'completed'
    },
  ];

  // Sample upcoming appointments with detailed information
  const upcomingAppointmentsData = [
    {
      id: '1',
      doctorName: 'Dr. Sarah Johnson, M.D.',
      specialty: 'Cardiology',
      avatar: 'https://images.pexels.com/photos/4386466/pexels-photo-4386466.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.8,
      isFavorite: true,
      status: 'upcoming',
      date: '2024-01-15',
      time: '10:30 AM',
      duration: '45 minutes',
      location: 'Medical Center Building',
      address: '123 Healthcare Ave, Suite 205',
      room: 'Room 205',
      phone: '+1 (555) 123-4567',
      notes: 'Please arrive 15 minutes early. Bring your ID and insurance card.',
      appointmentType: 'In-person consultation'
    },
    {
      id: '2',
      doctorName: 'Dr. Michael Chen, Ph.D.',
      specialty: 'Dermatology',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.9,
      isFavorite: false,
      status: 'upcoming',
      date: '2024-01-18',
      time: '2:00 PM',
      duration: '30 minutes',
      location: 'Skin Care Clinic',
      address: '456 Wellness Street, Floor 3',
      room: 'Room 301',
      phone: '+1 (555) 987-6543',
      notes: 'Virtual consultation. Please ensure stable internet connection.',
      appointmentType: 'Video consultation'
    },
    {
      id: '3',
      doctorName: 'Dr. Emily Rodriguez, M.D.',
      specialty: 'Pediatrics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.7,
      isFavorite: true,
      status: 'upcoming',
      date: '2024-01-20',
      time: '9:00 AM',
      duration: '60 minutes',
      location: 'Children\'s Medical Center',
      address: '789 Pediatric Lane, Building A',
      room: 'Room 102',
      phone: '+1 (555) 456-7890',
      notes: 'Annual checkup. Please bring vaccination records.',
      appointmentType: 'In-person consultation'
    }
  ];

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case 'Complete':
        return appointmentData.filter(apt => apt.status === 'completed');
      case 'Upcoming':
        return upcomingAppointmentsData;
      case 'Cancelled':
        return cancelledAppointments.map(apt => ({
          id: apt.id,
          doctorName: apt.doctorName,
          specialty: apt.doctorSpecialty,
          avatar: apt.doctorAvatar,
          rating: 4.5,
          isFavorite: false,
          status: apt.status
        }));
      default:
        return appointmentData;
    }
  };

  const filteredAppointments = getFilteredAppointments();

  const AppointmentCard = ({ appointment }: { appointment: any }) => (
    <Card 
      sx={{ 
        mb: 2,
        borderRadius: 4,
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
        border: '1px solid rgba(139, 92, 246, 0.1)',
        boxShadow: '0 2px 12px rgba(139, 92, 246, 0.1)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': { 
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 20px rgba(139, 92, 246, 0.15)',
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" gap={2}>
          <Avatar 
            src={appointment.avatar} 
            sx={{ 
              width: 80, 
              height: 80,
              border: '3px solid white',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
            }}
          />
          
          <Box flex={1}>
            <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
              <Box>
                <Typography variant="h6" fontWeight={600} color="#3B82F6" mb={0.5}>
                  {appointment.doctorName}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {appointment.specialty}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Rating 
                    value={appointment.rating} 
                    readOnly 
                    size="small"
                    sx={{
                      '& .MuiRating-iconFilled': {
                        color: '#FACC15',
                      }
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {appointment.rating}
                  </Typography>
                  <IconButton 
                    size="small"
                    sx={{ 
                      ml: 1,
                      backgroundColor: 'white',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      '&:hover': { backgroundColor: '#F9FAFB' }
                    }}
                  >
                    <Heart 
                      size={16} 
                      color={appointment.isFavorite ? '#EF4444' : '#9CA3AF'}
                      fill={appointment.isFavorite ? '#EF4444' : 'none'}
                    />
                  </IconButton>
                </Box>
              </Box>
            </Box>

            {/* Appointment Details for Upcoming */}
            {activeTab === 'Upcoming' && appointment.date && (
              <Box mb={2}>
                <Divider sx={{ mb: 2 }} />
                
                {/* Date and Time */}
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Calendar size={16} color="#3B82F6" />
                  <Typography variant="body2" fontWeight={500} color="#3B82F6">
                    {new Date(appointment.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Clock size={16} color="#3B82F6" />
                  <Typography variant="body2" fontWeight={500} color="#3B82F6">
                    {appointment.time} ({appointment.duration})
                  </Typography>
                </Box>

                {/* Location */}
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <MapPin size={16} color="#3B82F6" />
                  <Box>
                    <Typography variant="body2" fontWeight={500} color="#3B82F6">
                      {appointment.location}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontSize="0.75rem">
                      {appointment.address} - {appointment.room}
                    </Typography>
                  </Box>
                </Box>

                {/* Phone */}
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Phone size={16} color="#3B82F6" />
                  <Typography variant="body2" fontWeight={500} color="#3B82F6">
                    {appointment.phone}
                  </Typography>
                </Box>

                {/* Appointment Type */}
                <Chip 
                  label={appointment.appointmentType}
                  size="small"
                  sx={{
                    backgroundColor: appointment.appointmentType.includes('Video') 
                      ? 'rgba(34, 197, 94, 0.1)' 
                      : 'rgba(59, 130, 246, 0.1)',
                    color: appointment.appointmentType.includes('Video') 
                      ? '#22C55E' 
                      : '#3B82F6',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    mb: 1
                  }}
                />

                {/* Notes */}
                {appointment.notes && (
                  <Box 
                    sx={{ 
                      backgroundColor: 'rgba(251, 191, 36, 0.1)', 
                      p: 1, 
                      borderRadius: 2,
                      border: '1px solid rgba(251, 191, 36, 0.2)'
                    }}
                  >
                    <Typography variant="body2" color="#92400E" fontSize="0.75rem">
                      📝 {appointment.notes}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
            
            <Box display="flex" gap={1}>
              {activeTab === 'Complete' ? (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      borderColor: 'rgba(59, 130, 246, 0.3)',
                      color: '#3B82F6',
                      backgroundColor: 'rgba(59, 130, 246, 0.05)',
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      '&:hover': { 
                        borderColor: '#3B82F6', 
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      }
                    }}
                  >
                    Re-Book
                  </Button>
                  
                  <Button
                    variant="contained"
                    size="small"
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      backgroundColor: '#3B82F6',
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      '&:hover': { backgroundColor: '#2563EB' }
                    }}
                  >
                    Add Review
                  </Button>
                </>
              ) : activeTab === 'Upcoming' ? (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      borderColor: 'rgba(239, 68, 68, 0.3)',
                      color: '#EF4444',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      '&:hover': { 
                        borderColor: '#EF4444', 
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      }
                    }}
                  >
                    Cancel
                  </Button>
                  
                  <Button
                    variant="contained"
                    size="small"
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      backgroundColor: '#3B82F6',
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      '&:hover': { backgroundColor: '#2563EB' }
                    }}
                  >
                    Reschedule
                  </Button>
                </>
              ) : null}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F8FAFF 50%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 10,
    }}>
      {/* Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'transparent',
          color: '#3B82F6',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
          <IconButton 
            onClick={() => navigate('/home')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            All Appointment
          </Typography>
          
          <Box width={48} /> {/* Spacer for centering */}
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Tab Pills */}
        <Box display="flex" gap={1} mb={3} sx={{ overflowX: 'auto', pb: 1 }}>
          {['Complete', 'Upcoming', 'Cancelled'].map((tab) => (
            <Chip
              key={tab}
              label={tab}
              onClick={() => setActiveTab(tab)}
              sx={{
                backgroundColor: activeTab === tab ? '#3B82F6' : 'rgba(59, 130, 246, 0.1)',
                color: activeTab === tab ? 'white' : '#3B82F6',
                borderRadius: 6,
                minWidth: 100,
                height: 40,
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: activeTab === tab ? '#2563EB' : 'rgba(59, 130, 246, 0.2)',
                }
              }}
            />
          ))}
        </Box>

        {/* Appointments List */}
        <Box>
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          ) : (
            <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
              <Star size={48} color="#9CA3AF" />
              <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
                No {activeTab.toLowerCase()} appointments
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                {activeTab === 'Upcoming' 
                  ? 'Book your next appointment with a qualified doctor'
                  : `Your ${activeTab.toLowerCase()} appointments will appear here`
                }
              </Typography>
              {activeTab === 'Upcoming' && (
                <Button 
                  variant="contained" 
                  onClick={() => navigate('/doctors')}
                  sx={{ borderRadius: 2 }}
                >
                  Find a Doctor
                </Button>
              )}
            </Card>
          )}
        </Box>
      </Container>
    </Box>
  );
};