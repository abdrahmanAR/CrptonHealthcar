import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  IconButton,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { 
  Search, 
  Bell, 
  Settings,
  Heart,
  MessageCircle,
  Star,
  Video,
  Phone,
  Calendar,
  Clock,
  Plus,
  Filter,
  MapPin,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getUpcomingAppointments, cancelAppointment } = useAppointmentStore();
  const upcomingAppointments = getUpcomingAppointments();
  
  const [selectedDate, setSelectedDate] = useState(14); // Saturday selected as in image
  const [searchQuery, setSearchQuery] = useState('');
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showQuickBook, setShowQuickBook] = useState(false);
  
  // Generate dates for the week
  const generateWeekDates = () => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dates = [9, 10, 11, 12, 13, 14];
    return days.map((day, index) => ({
      day,
      date: dates[index],
      isSelected: dates[index] === selectedDate,
      isToday: dates[index] === 11, // Wednesday is today
    }));
  };

  const weekDates = generateWeekDates();

  // Today's schedule with real appointment data
  const getTodaySchedule = () => {
    const baseSchedule = [
      { time: '9 AM', isAvailable: true },
      { time: '10 AM', isAvailable: false, appointment: upcomingAppointments[0] },
      { time: '11 AM', isAvailable: true },
      { time: '12 PM', isAvailable: true },
      { time: '1 PM', isAvailable: true },
      { time: '2 PM', isAvailable: true },
      { time: '3 PM', isAvailable: true },
      { time: '4 PM', isAvailable: true },
    ];
    
    return baseSchedule;
  };

  const todaySchedule = getTodaySchedule();

  // Featured doctors with real functionality
  const featuredDoctors = [
    {
      id: '1',
      name: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      consultations: 60,
      isFavorite: true,
      nextAvailable: 'Today 3:00 PM',
      price: 150,
      location: 'Downtown Medical Center',
    },
    {
      id: '2',
      name: 'Dr. Alexander Bennett, Ph.D.',
      specialty: 'Dermato-Genetics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.5,
      consultations: 40,
      isFavorite: false,
      nextAvailable: 'Tomorrow 10:00 AM',
      price: 120,
      location: 'City Health Plaza',
    },
    {
      id: '3',
      name: 'Dr. Sophia Martinez, Ph.D.',
      specialty: 'Cosmetic Bioengineering',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      consultations: 150,
      isFavorite: false,
      nextAvailable: 'Friday 2:30 PM',
      price: 200,
      location: 'Advanced Dermatology Clinic',
    },
  ];

  const handleQuickSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/doctors?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/doctors');
    }
  };

  const handleBookAppointment = (doctorId: string) => {
    navigate(`/doctors/${doctorId}/book`);
  };

  const handleAppointmentClick = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowAppointmentDetails(true);
  };

  const handleCancelAppointment = () => {
    if (selectedAppointment) {
      cancelAppointment(selectedAppointment.id);
      setShowAppointmentDetails(false);
      setSelectedAppointment(null);
    }
  };

  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F0F7FF 30%, #F8FAFF 70%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 12,
    }}>
      <Container maxWidth="sm" sx={{ pt: 3, px: 2 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar 
              src={user?.avatar}
              sx={{ 
                width: 56, 
                height: 56,
                border: '3px solid white',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                cursor: 'pointer',
              }}
              onClick={() => navigate('/profile')}
            >
              {user?.firstName?.[0]}
            </Avatar>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                Hi, Welcome Back
              </Typography>
              <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem', color: '#1F2937' }}>
                {user?.firstName} {user?.lastName}
              </Typography>
            </Box>
          </Box>
          
          <Box display="flex" gap={1}>
            <IconButton 
              sx={{ 
                width: 44,
                height: 44,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                position: 'relative',
                '&:hover': { 
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                  transform: 'scale(1.05)',
                }
              }}
              onClick={() => navigate('/notifications')}
            >
              <Bell size={20} color="#3B82F6" />
              {upcomingAppointments.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 8,
                    height: 8,
                    backgroundColor: '#EF4444',
                    borderRadius: '50%',
                  }}
                />
              )}
            </IconButton>
            <IconButton 
              sx={{ 
                width: 44,
                height: 44,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                '&:hover': { 
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                  transform: 'scale(1.05)',
                }
              }}
              onClick={() => navigate('/profile')}
            >
              <Settings size={20} color="#3B82F6" />
            </IconButton>
          </Box>
        </Box>

        {/* Quick Actions */}
        <Box display="flex" gap={2} mb={4}>
          <Button
            variant="outlined"
            startIcon={<Search size={18} />}
            onClick={() => navigate('/doctors')}
            sx={{
              borderRadius: 3,
              textTransform: 'none',
              borderColor: 'rgba(59, 130, 246, 0.3)',
              color: '#3B82F6',
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
              fontWeight: 500,
              px: 3,
              py: 1,
              '&:hover': { 
                borderColor: '#3B82F6', 
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                transform: 'translateY(-1px)',
              }
            }}
          >
            Doctors
          </Button>
          <Button
            variant="outlined"
            startIcon={<Heart size={18} />}
            onClick={() => navigate('/favorites')}
            sx={{
              borderRadius: 3,
              textTransform: 'none',
              borderColor: 'rgba(239, 68, 68, 0.3)',
              color: '#EF4444',
              backgroundColor: 'rgba(239, 68, 68, 0.05)',
              fontWeight: 500,
              px: 3,
              py: 1,
              '&:hover': { 
                borderColor: '#EF4444', 
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                transform: 'translateY(-1px)',
              }
            }}
          >
            Favorite
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => setShowQuickBook(true)}
            sx={{
              borderRadius: 3,
              textTransform: 'none',
              backgroundColor: '#10B981',
              fontWeight: 500,
              px: 3,
              py: 1,
              '&:hover': { 
                backgroundColor: '#059669',
                transform: 'translateY(-1px)',
              }
            }}
          >
            Book
          </Button>
        </Box>

        {/* Smart Search Bar */}
        <TextField
          fullWidth
          placeholder="Search doctors, symptoms, or specialties..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleQuickSearch()}
          sx={{ 
            mb: 4,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'rgba(139, 92, 246, 0.08)',
              borderRadius: 4,
              border: '1px solid rgba(139, 92, 246, 0.2)',
              height: 56,
              '& fieldset': { border: 'none' },
              '&:hover': { 
                backgroundColor: 'rgba(139, 92, 246, 0.12)',
                '& fieldset': { border: 'none' }
              },
              '&.Mui-focused': { 
                backgroundColor: 'rgba(139, 92, 246, 0.12)',
                '& fieldset': { border: 'none' }
              },
            }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={handleQuickSearch}>
                  <Search size={22} color="#8B5CF6" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        {/* Interactive Date Selector */}
        <Box display="flex" gap={1.5} mb={4} sx={{ overflowX: 'auto', pb: 1 }}>
          {weekDates.map((dateItem) => (
            <Box
              key={dateItem.date}
              onClick={() => setSelectedDate(dateItem.date)}
              sx={{
                minWidth: 64,
                height: 88,
                borderRadius: 4,
                backgroundColor: dateItem.isSelected ? '#3B82F6' : 'white',
                color: dateItem.isSelected ? 'white' : '#6B7280',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: dateItem.isSelected 
                  ? '0 8px 25px rgba(59, 130, 246, 0.4)' 
                  : '0 4px 12px rgba(0, 0, 0, 0.08)',
                border: dateItem.isSelected ? 'none' : '1px solid rgba(0, 0, 0, 0.06)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: dateItem.isSelected 
                    ? '0 12px 35px rgba(59, 130, 246, 0.5)' 
                    : '0 8px 20px rgba(0, 0, 0, 0.12)',
                }
              }}
            >
              <Typography variant="h5" fontWeight={700} sx={{ fontSize: '1.5rem' }}>
                {dateItem.date}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.75rem', fontWeight: 500 }}>
                {dateItem.day}
              </Typography>
              {dateItem.isToday && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 8,
                    width: 6,
                    height: 6,
                    backgroundColor: dateItem.isSelected ? 'white' : '#3B82F6',
                    borderRadius: '50%',
                  }}
                />
              )}
            </Box>
          ))}
        </Box>

        {/* Today's Schedule */}
        <Box mb={5}>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            textAlign="center" 
            mb={3}
            sx={{ fontSize: '0.875rem', fontWeight: 500 }}
          >
            {selectedDate === 11 ? '11 Wednesday - Today' : `${selectedDate} ${weekDates.find(d => d.date === selectedDate)?.day} - ${selectedDate === 11 ? 'Today' : selectedDate > 11 ? 'Upcoming' : 'Past'}`}
          </Typography>
          
          <Box sx={{ position: 'relative' }}>
            {todaySchedule.map((slot, index) => (
              <Box key={index} display="flex" alignItems="center" mb={3}>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    width: 55, 
                    color: '#6B7280',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                >
                  {slot.time}
                </Typography>
                
                <Box sx={{ 
                  width: 2, 
                  height: 50, 
                  backgroundColor: '#E5E7EB', 
                  mx: 2.5,
                  position: 'relative'
                }}>
                  <Box sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: slot.isAvailable ? '#E5E7EB' : '#3B82F6',
                    position: 'absolute',
                    left: -4,
                    top: 20,
                    border: '2px solid white',
                    boxShadow: slot.isAvailable ? 'none' : '0 2px 8px rgba(59, 130, 246, 0.3)',
                  }} />
                </Box>
                
                <Box flex={1}>
                  {!slot.isAvailable && slot.appointment ? (
                    <Card 
                      sx={{ 
                        backgroundColor: 'rgba(59, 130, 246, 0.06)',
                        border: '1px solid rgba(59, 130, 246, 0.15)',
                        borderRadius: 3,
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.1)',
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
                      }}
                      onClick={() => handleAppointmentClick(slot.appointment)}
                    >
                      <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                          <Typography variant="subtitle2" fontWeight={600} color="#3B82F6" sx={{ fontSize: '0.95rem' }}>
                            {slot.appointment.doctorName}
                          </Typography>
                          <Box display="flex" gap={0.5}>
                            <IconButton size="small" sx={{ p: 0.5 }}>
                              <Video size={16} color="#3B82F6" />
                            </IconButton>
                            <IconButton size="small" sx={{ p: 0.5 }}>
                              <Phone size={16} color="#3B82F6" />
                            </IconButton>
                          </Box>
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                          {slot.appointment.doctorSpecialty}
                        </Typography>
                        <Box mt={1}>
                          <Chip 
                            label={slot.appointment.type === 'video' ? 'Video Call' : 'In-Person'}
                            size="small"
                            color={slot.appointment.type === 'video' ? 'primary' : 'secondary'}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  ) : (
                    <Box 
                      sx={{ 
                        height: 50, 
                        display: 'flex', 
                        alignItems: 'center',
                        color: '#9CA3AF',
                        cursor: 'pointer',
                        '&:hover': { color: '#6B7280' }
                      }}
                      onClick={() => setShowQuickBook(true)}
                    >
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        Available - Click to book
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Featured Doctors with Booking */}
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight={600}>
              Available Doctors
            </Typography>
            <Button 
              variant="text" 
              size="small"
              onClick={() => navigate('/doctors')}
              endIcon={<Filter size={16} />}
            >
              View All
            </Button>
          </Box>
          
          {featuredDoctors.map((doctor) => (
            <Card 
              key={doctor.id}
              sx={{ 
                mb: 3,
                borderRadius: 4,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                border: '1px solid rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
                }
              }}
              onClick={() => navigate(`/doctors/${doctor.id}`)}
            >
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" gap={2.5}>
                  <Avatar 
                    src={doctor.avatar} 
                    sx={{ 
                      width: 72, 
                      height: 72,
                      border: '3px solid white',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                    }}
                  />
                  
                  <Box flex={1}>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={1.5}>
                      <Box>
                        <Typography variant="h6" fontWeight={600} color="#3B82F6" sx={{ fontSize: '1.1rem', mb: 0.5 }}>
                          {doctor.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 0.5 }}>
                          {doctor.specialty}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                          <MapPin size={14} color="#6B7280" />
                          <Typography variant="caption" color="text.secondary">
                            {doctor.location}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <IconButton 
                        size="small"
                        sx={{ 
                          backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                          '&:hover': { 
                            backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                            transform: 'scale(1.1)',
                          }
                        }}
                      >
                        <Heart 
                          size={18} 
                          color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                          fill={doctor.isFavorite ? '#EF4444' : 'none'}
                        />
                      </IconButton>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Box display="flex" alignItems="center" gap={2.5}>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <Star size={16} color="#FACC15" fill="#FACC15" />
                          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.875rem' }}>
                            {doctor.rating}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <MessageCircle size={16} color="#6B7280" />
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                            {doctor.consultations}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" fontWeight={600} color="#10B981" sx={{ fontSize: '0.875rem' }}>
                          ${doctor.price}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Clock size={14} color="#10B981" />
                        <Typography variant="caption" color="#10B981" fontWeight={500}>
                          {doctor.nextAvailable}
                        </Typography>
                      </Box>
                      
                      <Button
                        variant="contained"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBookAppointment(doctor.id);
                        }}
                        sx={{
                          backgroundColor: '#3B82F6',
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 500,
                          px: 3,
                          '&:hover': { backgroundColor: '#2563EB' }
                        }}
                      >
                        Book Now
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Appointment Details Dialog */}
        <Dialog 
          open={showAppointmentDetails} 
          onClose={() => setShowAppointmentDetails(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Appointment Details
            </Typography>
          </DialogTitle>
          <DialogContent>
            {selectedAppointment && (
              <Box>
                <Box display="flex" gap={2} mb={3}>
                  <Avatar 
                    src={selectedAppointment.doctorAvatar} 
                    sx={{ width: 60, height: 60 }}
                  />
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="#3B82F6">
                      {selectedAppointment.doctorName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAppointment.doctorSpecialty}
                    </Typography>
                  </Box>
                </Box>
                
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="Date & Time"
                      secondary={`${selectedAppointment.date.toDateString()} at ${selectedAppointment.time}`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Type"
                      secondary={selectedAppointment.type === 'video' ? 'Video Consultation' : 'In-Person Visit'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Fee"
                      secondary={`$${selectedAppointment.price}`}
                    />
                  </ListItem>
                  {selectedAppointment.notes && (
                    <ListItem>
                      <ListItemText 
                        primary="Notes"
                        secondary={selectedAppointment.notes}
                      />
                    </ListItem>
                  )}
                </List>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowAppointmentDetails(false)}>
              Close
            </Button>
            <Button 
              onClick={handleCancelAppointment}
              color="error"
              variant="outlined"
            >
              Cancel Appointment
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setShowAppointmentDetails(false);
                navigate('/chat');
              }}
            >
              Message Doctor
            </Button>
          </DialogActions>
        </Dialog>

        {/* Quick Book Dialog */}
        <Dialog 
          open={showQuickBook} 
          onClose={() => setShowQuickBook(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Quick Book Appointment
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Choose from available doctors or search for a specific specialist.
            </Alert>
            <List>
              {featuredDoctors.slice(0, 2).map((doctor) => (
                <ListItem 
                  key={doctor.id}
                  button
                  onClick={() => {
                    setShowQuickBook(false);
                    handleBookAppointment(doctor.id);
                  }}
                >
                  <ListItemAvatar>
                    <Avatar src={doctor.avatar} />
                  </ListItemAvatar>
                  <ListItemText 
                    primary={doctor.name}
                    secondary={`${doctor.specialty} • ${doctor.nextAvailable}`}
                  />
                  <Typography variant="body2" color="primary" fontWeight={600}>
                    ${doctor.price}
                  </Typography>
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowQuickBook(false)}>
              Cancel
            </Button>
            <Button 
              variant="outlined"
              onClick={() => {
                setShowQuickBook(false);
                navigate('/doctors');
              }}
            >
              Browse All Doctors
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};