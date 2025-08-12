import React, { useState, useEffect } from 'react';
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
  Alert,
  Snackbar,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useAuthStore } from '../../store/authStore';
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
  const { user } = useAuthStore();
  const { 
    appointments, 
    isLoading,
    error,
    fetchAppointments,
    fetchAppointmentsByStatus,
    cancelAppointment,
    addReview,
    clearError,
    getUpcomingAppointments,
    getCompletedAppointments,
    getCancelledAppointments
  } = useAppointmentStore();
  
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [showError, setShowError] = useState(false);

  // Load appointments when component mounts
  useEffect(() => {
    if (user?.id) {
      fetchAppointments(user.id);
    } else {
      console.log('No user ID found, cannot fetch appointments');
    }
  }, [user?.id, fetchAppointments]);

  // Handle error display
  useEffect(() => {
    if (error) {
      setShowError(true);
    }
  }, [error]);

  const handleTabChange = async (tab: string) => {
    setActiveTab(tab);
    if (user?.id) {
      try {
        if (tab === 'Complete') {
          await fetchAppointmentsByStatus(user.id, 'Completed');
        } else if (tab === 'Upcoming') {
          await fetchAppointmentsByStatus(user.id, 'Upcoming');
        } else if (tab === 'Cancelled') {
          await fetchAppointmentsByStatus(user.id, 'Cancelled');
        }
      } catch (error) {
        console.error('Failed to fetch appointments by status:', error);
      }
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await cancelAppointment(appointmentId, 'Cancelled by patient');
      // Refresh appointments after cancellation
      if (user?.id) {
        await fetchAppointments(user.id);
      }
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
    }
  };

  const handleAddReview = async (appointmentId: string, rating: number, comment: string) => {
    try {
      await addReview(appointmentId, rating, comment);
      // Refresh appointments after adding review
      if (user?.id) {
        await fetchAppointments(user.id);
      }
    } catch (error) {
      console.error('Failed to add review:', error);
    }
  };

  const handleCloseError = () => {
    setShowError(false);
    clearError();
  };

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case 'Complete':
        return getCompletedAppointments();
      case 'Upcoming':
        return getUpcomingAppointments();
      case 'Cancelled':
        return getCancelledAppointments();
      default:
        return appointments;
    }
  };

  const filteredAppointments = getFilteredAppointments();
  
  console.log('AppointmentsList - all appointments:', appointments);
  console.log('AppointmentsList - filtered appointments:', filteredAppointments);
  console.log('AppointmentsList - activeTab:', activeTab);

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
          {/* Use local fallback if external image fails */}
          <Avatar 
            src={appointment.doctorAvatar || '/image.png'} 
            imgProps={{ onError: (e) => { (e.currentTarget as HTMLImageElement).src = '/image.png'; } }}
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
                  {appointment.doctorSpecialty || 'General Medicine'}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Rating 
                    value={appointment.doctorRating || 4.5} 
                    readOnly 
                    size="small"
                    sx={{
                      '& .MuiRating-iconFilled': {
                        color: '#FACC15',
                      }
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {appointment.doctorRating || 4.5}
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
            {activeTab === 'Upcoming' && appointment.appointmentDate && (
              <Box mb={2}>
                <Divider sx={{ mb: 2 }} />
                
                {/* Date and Time */}
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Calendar size={16} color="#3B82F6" />
                  <Typography variant="body2" fontWeight={500} color="#3B82F6">
                    {new Date(appointment.appointmentDate).toLocaleDateString('en-US', { 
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
                    {appointment.appointmentTime} ({appointment.duration})
                  </Typography>
                </Box>

                {/* Location */}
                {appointment.location && (
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <MapPin size={16} color="#3B82F6" />
                    <Box>
                      <Typography variant="body2" fontWeight={500} color="#3B82F6">
                        {appointment.location}
                      </Typography>
                      {appointment.address && (
                        <Typography variant="body2" color="text.secondary" fontSize="0.75rem">
                          {appointment.address} {appointment.room && `- ${appointment.room}`}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}

                {/* Phone */}
                {appointment.phone && (
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Phone size={16} color="#3B82F6" />
                    <Typography variant="body2" fontWeight={500} color="#3B82F6">
                      {appointment.phone}
                    </Typography>
                  </Box>
                )}

                {/* Appointment Type */}
                <Chip 
                  label={appointment.type || 'In-person consultation'}
                  size="small"
                  sx={{
                    backgroundColor: appointment.type?.includes('Video') 
                      ? 'rgba(34, 197, 94, 0.1)' 
                      : 'rgba(59, 130, 246, 0.1)',
                    color: appointment.type?.includes('Video') 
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
                    onClick={() => navigate('/doctors')}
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
                  
                  {!appointment.reviewSubmitted && (
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleAddReview(appointment.id, 5, 'Great experience!')}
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
                  )}
                </>
              ) : activeTab === 'Upcoming' ? (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => handleCancelAppointment(appointment.id)}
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
                    onClick={() => navigate('/book-appointment')}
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
              onClick={() => handleTabChange(tab)}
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

        {/* Loading State */}
        {isLoading && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
            <Typography variant="h6" color="text.secondary" mb={1}>
              Loading appointments...
            </Typography>
          </Card>
        )}

        {/* Appointments List */}
        {!isLoading && (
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
        )}
      </Container>

      {/* Error Snackbar */}
      <Snackbar
        open={showError}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};