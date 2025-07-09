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
  Check,
  X,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getUpcomingAppointments, cancelAppointment } = useAppointmentStore();
  const upcomingAppointments = getUpcomingAppointments();
  
  const [selectedDate, setSelectedDate] = useState(14); // Saturday selected as default
  const [searchQuery, setSearchQuery] = useState('');
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showQuickBook, setShowQuickBook] = useState(false);
  
  // Generate dates for the week
  const generateWeekDates = () => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const dates = [9, 10, 11, 12, 13, 14, 15];
    return days.map((day, index) => ({
      day,
      date: dates[index],
      isSelected: dates[index] === selectedDate,
      isToday: dates[index] === 11, // Wednesday is today
    }));
  };

  const weekDates = generateWeekDates();

  // Sample appointments data for the selected day
  const getAppointmentsForDay = (date: number) => {
    const appointmentsData = [
      {
        id: '1',
        time: '9 AM',
        doctor: 'Dr. Olivia Turner, M.D.',
        specialty: 'Treatment and prevention of skin and photodermatitis',
        avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        status: 'confirmed',
        date: 14,
      },
      {
        id: '2',
        time: '11 AM',
        doctor: 'Dr. Alexander Bennett, Ph.D.',
        specialty: 'Dermato-Genetics consultation and skin analysis',
        avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        status: 'confirmed',
        date: 14,
      },
      {
        id: '3',
        time: '2 PM',
        doctor: 'Dr. Sophia Martinez, Ph.D.',
        specialty: 'Cosmetic Bioengineering and skin treatment',
        avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        status: 'pending',
        date: 14,
      },
      {
        id: '4',
        time: '10 AM',
        doctor: 'Dr. Michael Davidson, M.D.',
        specialty: 'Solar Dermatology and UV protection consultation',
        avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
        status: 'confirmed',
        date: 11,
      },
    ];

    return appointmentsData.filter(apt => apt.date === date);
  };

  const dayAppointments = getAppointmentsForDay(selectedDate);

  // Generate time slots for the day
  const timeSlots = [
    '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'
  ];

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

  const handleConfirmAppointment = (appointmentId: string) => {
    console.log('Confirming appointment:', appointmentId);
  };

  const handleCancelAppointment = (appointmentId: string) => {
    cancelAppointment(appointmentId);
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
                مرحباً، أهلاً بعودتك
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

        {/* Top Navigation Pills */}
        <Box display="flex" gap={2} mb={4} justifyContent="center">
          <Chip
            label="الأطباء"
            onClick={() => navigate('/doctors')}
            sx={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: '#3B82F6',
              borderRadius: 6,
              px: 2,
              py: 1,
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
              }
            }}
          />
          <Chip
            label="المفضلة"
            onClick={() => navigate('/favorites')}
            sx={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              color: '#EF4444',
              borderRadius: 6,
              px: 2,
              py: 1,
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
              }
            }}
            icon={<Heart size={16} />}
          />
          <IconButton 
            sx={{ 
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: '#3B82F6',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.2)' }
            }}
          >
            <Filter size={20} />
          </IconButton>
          <IconButton 
            sx={{ 
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: '#3B82F6',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.2)' }
            }}
            onClick={handleQuickSearch}
          >
            <Search size={20} />
          </IconButton>
        </Box>

        {/* Smart Search Bar */}
        <TextField
          fullWidth
          placeholder="ابحث عن الأطباء، الأعراض، أو التخصصات..."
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

        {/* Horizontal Day Selector */}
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

        {/* Appointment Timeline View */}
        <Box mb={5}>
          <Typography 
            variant="h6" 
            fontWeight={600} 
            sx={{ mb: 3, color: '#3B82F6', textAlign: 'center' }}
          >
            🗓️ جدول المواعيد - {selectedDate} {weekDates.find(d => d.date === selectedDate)?.day}
          </Typography>
          
          <Box sx={{ position: 'relative' }}>
            {timeSlots.map((timeSlot, index) => {
              const appointment = dayAppointments.find(apt => apt.time === timeSlot);
              
              return (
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
                    {timeSlot}
                  </Typography>
                  
                  <Box sx={{ 
                    width: 2, 
                    height: 60, 
                    backgroundColor: '#E5E7EB', 
                    mx: 2.5,
                    position: 'relative'
                  }}>
                    <Box sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: appointment ? '#3B82F6' : '#E5E7EB',
                      position: 'absolute',
                      left: -4,
                      top: 25,
                      border: '2px solid white',
                      boxShadow: appointment ? '0 2px 8px rgba(59, 130, 246, 0.3)' : 'none',
                    }} />
                  </Box>
                  
                  <Box flex={1}>
                    {appointment ? (
                      <Card 
                        sx={{ 
                          backgroundColor: 'rgba(59, 130, 246, 0.06)',
                          border: '1px solid rgba(59, 130, 246, 0.15)',
                          borderRadius: 3,
                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.1)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': { 
                            backgroundColor: 'rgba(59, 130, 246, 0.08)',
                            transform: 'translateY(-1px)',
                          }
                        }}
                        onClick={() => handleAppointmentClick(appointment)}
                      >
                        <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                            <Box display="flex" gap={2}>
                              <Avatar 
                                src={appointment.avatar} 
                                sx={{ width: 50, height: 50 }}
                              />
                              <Box>
                                <Typography variant="subtitle2" fontWeight={600} color="#3B82F6" sx={{ fontSize: '0.95rem' }}>
                                  {appointment.doctor}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                                  {appointment.specialty}
                                </Typography>
                              </Box>
                            </Box>
                            
                            <Box display="flex" gap={0.5}>
                              <IconButton 
                                size="small" 
                                sx={{ 
                                  backgroundColor: 'rgba(34, 197, 94, 0.1)',
                                  '&:hover': { backgroundColor: 'rgba(34, 197, 94, 0.2)' }
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleConfirmAppointment(appointment.id);
                                }}
                              >
                                <Check size={16} color="#22C55E" />
                              </IconButton>
                              <IconButton 
                                size="small" 
                                sx={{ 
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.2)' }
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCancelAppointment(appointment.id);
                                }}
                              >
                                <X size={16} color="#EF4444" />
                              </IconButton>
                            </Box>
                          </Box>
                          
                          <Box display="flex" gap={0.5}>
                            <Chip 
                              label={appointment.status === 'confirmed' ? 'مؤكد' : 'في الانتظار'}
                              size="small"
                              color={appointment.status === 'confirmed' ? 'success' : 'warning'}
                              sx={{ fontSize: '0.75rem' }}
                            />
                            <IconButton size="small" sx={{ p: 0.5 }}>
                              <Video size={16} color="#3B82F6" />
                            </IconButton>
                            <IconButton size="small" sx={{ p: 0.5 }}>
                              <Phone size={16} color="#3B82F6" />
                            </IconButton>
                          </Box>
                        </CardContent>
                      </Card>
                    ) : (
                      <Box 
                        sx={{ 
                          height: 60, 
                          display: 'flex', 
                          alignItems: 'center',
                          color: '#9CA3AF',
                          cursor: 'pointer',
                          borderRadius: 2,
                          border: '1px dashed #D1D5DB',
                          px: 2,
                          transition: 'all 0.2s ease',
                          '&:hover': { 
                            color: '#6B7280',
                            borderColor: '#3B82F6',
                            backgroundColor: 'rgba(59, 130, 246, 0.02)',
                          }
                        }}
                        onClick={() => setShowQuickBook(true)}
                      >
                        <Plus size={16} style={{ marginRight: 8 }} />
                        <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                          متاح - اضغط للحجز
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Featured Doctors Section */}
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight={600}>
              الأطباء المتاحون
            </Typography>
            <Button 
              variant="text" 
              size="small"
              onClick={() => navigate('/doctors')}
              endIcon={<Filter size={16} />}
            >
              عرض الكل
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
                        احجز الآن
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
              تفاصيل الموعد
            </Typography>
          </DialogTitle>
          <DialogContent>
            {selectedAppointment && (
              <Box>
                <Box display="flex" gap={2} mb={3}>
                  <Avatar 
                    src={selectedAppointment.avatar} 
                    sx={{ width: 60, height: 60 }}
                  />
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="#3B82F6">
                      {selectedAppointment.doctor}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAppointment.specialty}
                    </Typography>
                  </Box>
                </Box>
                
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="التاريخ والوقت"
                      secondary={`${selectedDate} ${weekDates.find(d => d.date === selectedDate)?.day} في ${selectedAppointment.time}`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="النوع"
                      secondary="استشارة فيديو"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="الحالة"
                      secondary={selectedAppointment.status === 'confirmed' ? 'مؤكد' : 'في الانتظار'}
                    />
                  </ListItem>
                </List>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowAppointmentDetails(false)}>
              إغلاق
            </Button>
            <Button 
              onClick={() => {
                if (selectedAppointment) {
                  handleCancelAppointment(selectedAppointment.id);
                }
                setShowAppointmentDetails(false);
              }}
              color="error"
              variant="outlined"
            >
              إلغاء الموعد
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setShowAppointmentDetails(false);
                navigate('/chat');
              }}
            >
              مراسلة الطبيب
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
              حجز سريع
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              اختر من الأطباء المتاحين أو ابحث عن تخصص معين.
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
              إلغاء
            </Button>
            <Button 
              variant="outlined"
              onClick={() => {
                setShowQuickBook(false);
                navigate('/doctors');
              }}
            >
              تصفح جميع الأطباء
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};