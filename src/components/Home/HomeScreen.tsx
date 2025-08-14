import React, { useState } from 'react';
import { variables } from '../../variables';
import { useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  IconButton,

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

  Stethoscope,
} from 'lucide-react';
import { Check, X } from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getUpcomingAppointments, cancelAppointment } = useAppointmentStore();
  const upcomingAppointments = getUpcomingAppointments();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchQuery] = useState('');
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showQuickBook, setShowQuickBook] = useState(false);
  const [showDoctor, setDoctors] = useState([]);




  // مثال على شكل البيانات العائدة من السيرفر
  // [
  //   {
  //     "id": "guid-...",
  //     "fullName": "Dr John Doe",
  //     "email": "john@clinic.com",
  //     "specialization": "Cardiology",
  //     "location": "Cairo",
  //     "lastLogin": "2025-07-29T18:45:00Z"
  //   },
  //   ...
  // ]

  function refreshDoctors() {
    setLoading(true);

    // تأكد أن variables.API_URL ينتهي بـ "/" أو عدّل السطر التالي ليناسبك
    const url = `${variables.API_URL}UserControllers`;

    fetch(url, {
      method: "GET",
      headers: {
        // الأفضل طلب JSON
        Accept: "application/json"
      }
    })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP ${res.status} - ${text}`);
        }
        return res.json();
      })
      .then((data) => {
        setDoctors(data);           // ضع الأطباء في الحالة
      })
      .catch((err) => {
        console.error("Error fetching doctors:", err);
      })
      .finally(() => setLoading(false));
  }








  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [, setLoading] = useState(true);

  type Appointment = {
    id: string;
    appointmentDate: string;
    appointmentTime: string;
    details: string;
    doctorAvatar: string | null;
    doctorId: string;
    doctorName: string;
    patientId: string;
    patientName: string;
    status: string;
  };

  const generateWeekDates = () => {
    const today = new Date();
    const week = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      week.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        date: date, // 👈 هنا التاريخ الكامل
        isSelected: date.toDateString() === selectedDate.toDateString(),
        isToday: i === 0,
      });
    }

    return week;
  };

  const weekDates = useMemo(() => generateWeekDates(), [selectedDate]);

  //console.log('appointments', appointments);

  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDate);
      return (
        aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const dayAppointments = getAppointmentsForDay(selectedDate);

  // Generate time slots for the day
  const timeSlots = [
    '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM'
  ];

  // no status-based visuals in the timeline; pills are uniform like the reference

  //console.log('dayAppointments for selected date:', dayAppointments);
  //console.log('selectedDate:', selectedDate);


  /* const [departments, setDepartments] = useState([]);
   function refreshList() {
     fetch(variables.API_URL + "Department")
       .then(response => response.json())
       .then(data => {
         setDepartments(data);
       })
       .catch(error => console.error("Fetch error:", error));
   }*/


  function refreshAppointments() {
    if (!user?.id) return;

    fetch(variables.API_URL + "Appointment/GetByPatient/" + user?.id)
      .then(res => res.json())
      .then(data => {
        setAppointments(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching appointments:", err);
        setLoading(false);
      });
  }



  useEffect(() => {
    refreshAppointments();
  }, [user?.id]);

  useEffect(() => {
    refreshDoctors();
  }, []);
 // //console.log('showDoctor', showDoctor);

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
      nextAvailable: 'Today 1:00 PM',
      price: 200,
      location: 'Medical Tower',
    },
    {
      id: '4',
      name: 'Dr. Michael Davidson, M.D.',
      specialty: 'Nano-Dermatology',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.8,
      consultations: 90,
      isFavorite: true,
      nextAvailable: 'Tomorrow 11:00 AM',
      price: 180,
      location: 'Westside Medical',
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

  /*  const handleConfirmAppointment = (appointmentId: string) => {
      //console.log('Confirming appointment:', appointmentId);
    };*/

  const handleCancelAppointment = (appointmentId: string) => {
    cancelAppointment(appointmentId, 'Cancelled by patient');
  };

  return (
    <Box sx={{
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F0F7FF 30%, #F8FAFF 70%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 12,
    }}>
      <Container maxWidth="sm" sx={{ pt: 3, px: 2 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              src={user?.avatar}
              sx={{
                width: 48,
                height: 48,
                border: '2px solid white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}
              onClick={() => navigate('/profile')}
            >
              {user?.name?.[0]}
            </Avatar>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                Hi, WelcomeBack
              </Typography>
              <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem', color: '#1F2937' }}>
                {user?.name} {user?.lastName}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1}>
            <IconButton
              sx={{
                width: 40,
                height: 40,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                position: 'relative',
                '&:hover': {
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                }
              }}
              onClick={() => navigate('/notifications')}
            >
              <Bell size={18} color="#3B82F6" />
              {upcomingAppointments.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 6,
                    height: 6,
                    backgroundColor: '#EF4444',
                    borderRadius: '50%',
                  }}
                />
              )}
            </IconButton>
            <IconButton
              sx={{
                width: 40,
                height: 40,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                '&:hover': {
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                }
              }}
              onClick={() => navigate('/profile')}
            >
              <Settings size={18} color="#3B82F6" />
            </IconButton>
          </Box>
        </Box>

        {/* Navigation Pills */}
        <Box display="flex" gap={1} mb={3} justifyContent="space-between" alignItems="center">
          <Box display="flex" gap={1}>
            <Chip
              icon={<Stethoscope size={14} />}
              label="Doctors"
              onClick={() => navigate('/doctors')}
              sx={{
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                color: '#3B82F6',
                borderRadius: 4,
                px: 1.5,
                py: 0.5,
                fontSize: '0.75rem',
                fontWeight: 500,
                cursor: 'pointer',
                height: 32,
                '&:hover': {
                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                }
              }}
            />
            <Chip
              icon={<Heart size={14} />}
              label="Favorite"
              onClick={() => navigate('/favorites')}
              sx={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                color: '#EF4444',
                borderRadius: 4,
                px: 1.5,
                py: 0.5,
                fontSize: '0.75rem',
                fontWeight: 500,
                cursor: 'pointer',
                height: 32,
                '&:hover': {
                  backgroundColor: 'rgba(239, 68, 68, 0.2)',
                }
              }}
            />
          </Box>

          <IconButton
            sx={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: '#3B82F6',
              width: 36,
              height: 36,
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.2)' }
            }}
            onClick={handleQuickSearch}
          >
            <Search size={18} />
          </IconButton>
        </Box>

        {/* Horizontal Day Selector */}
        <Box display="flex" gap={1} mb={3} sx={{ overflowX: 'auto', pb: 1 }}>
          {weekDates.map((dateItem) => (
            <Box
              key={dateItem.date.toDateString()}
              onClick={() => setSelectedDate(dateItem.date)}
              sx={{
                minWidth: 50,
                height: 70,
                borderRadius: 3,
                backgroundColor: dateItem.isSelected ? '#3B82F6' : 'white',
                color: dateItem.isSelected ? 'white' : '#6B7280',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: dateItem.isSelected
                  ? '0 4px 12px rgba(59, 130, 246, 0.3)'
                  : '0 2px 8px rgba(0, 0, 0, 0.06)',
                border: dateItem.isSelected ? 'none' : '1px solid rgba(0, 0, 0, 0.06)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: dateItem.isSelected
                    ? '0 6px 16px rgba(59, 130, 246, 0.4)'
                    : '0 4px 12px rgba(0, 0, 0, 0.1)',
                }
              }}
            >
              <Typography variant="h6" fontWeight={700} sx={{ fontSize: '1.2rem' }}>
                {dateItem.date.getDate()}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8, fontSize: '0.7rem' }}>
                {dateItem.day}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Appointment Schedule - Fixed Height with Scroll */}
        <Box mb={4}>
          <Box display="flex" alignItems="center" gap={1} sx={{ mb: 2 }}>
            <Box sx={{ flex: 1, borderTop: '2px dotted #9DB7FF' }} />
            <Typography
              variant="body1"
              fontWeight={700}
              sx={{ color: '#3B82F6', textAlign: 'center', fontSize: '0.95rem', whiteSpace: 'nowrap' }}
            >
              {`${selectedDate.getDate()} ${selectedDate.toLocaleDateString('en-US', { weekday: 'long' })} - ${new Date().toDateString() === selectedDate.toDateString() ? 'Today' : ''}`}
            </Typography>
            <Box sx={{ flex: 1, borderTop: '2px dotted #9DB7FF' }} />
          </Box>

          <Card sx={{
            borderRadius: 3,
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
            height: '280px', // Fixed height
            overflow: 'hidden'
          }}>
            <Box sx={{
              height: '100%',
              overflowY: 'auto',
              p: 2,
              '&::-webkit-scrollbar': {
                width: '4px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#c1c1c1',
                borderRadius: '4px',
              },
            }}>
              {timeSlots.map((timeSlot, index) => {
                // البحث عن الموعد بناءً على الوقت مع مرونة في التطابق
                const appointment = dayAppointments.find(apt => {
                  // تحويل الوقت إلى تنسيق قابل للمقارنة
                  const aptTime = apt.appointmentTime?.toLowerCase() || '';
                  const slotTime = timeSlot.toLowerCase();
                  
                  // محاولة تطابق مباشر
                  if (aptTime === slotTime) return true;
                  
                  // تطابق مع تنسيق 24 ساعة (مثل "10:00" مع "10 AM")
                  if (slotTime.includes('am') || slotTime.includes('pm')) {
                    const hour = parseInt(slotTime.split(' ')[0]);
                    const isPM = slotTime.includes('pm');
                    const expectedHour = isPM && hour !== 12 ? hour + 12 : hour === 12 && !isPM ? 0 : hour;
                    
                    if (aptTime.includes(':')) {
                      const aptHour = parseInt(aptTime.split(':')[0]);
                      return aptHour === expectedHour;
                    }
                  }
                  
                  return false;
                });

                return (
                  <Box key={index} display="flex" alignItems="center" mb={1.25}>
                    <Typography
                      variant="body2"
                      sx={{
                        width: 56,
                        color: '#4B5563',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                      }}
                    >
                      {timeSlot}
                    </Typography>

                    {/* Slot area with horizontal dashed guideline and optional appointment pill */}
                    <Box sx={{ position: 'relative', flex: 1, height: 56 }}>
                      <Box sx={{
                        position: 'absolute',
                        top: '50%',
                        left: 0,
                        right: 0,
                        borderTop: '2px dashed #9DB7FF',
                        transform: 'translateY(-50%)',
                        opacity: 0.9
                      }} />

                      {appointment && (
                        <Card
                          elevation={0}
                          sx={{
                            position: 'absolute',
                            left: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'linear-gradient(180deg, #EAF1FF 0%, #DFE8FF 100%)',
                            border: '1px solid #D6E2FF',
                            borderRadius: '20px',
                            boxShadow: '0 2px 8px rgba(59, 130, 246, 0.10)',
                            overflow: 'hidden',
                            maxWidth: { xs: '100%', sm: '100%' }
                          }}
                          onClick={() => handleAppointmentClick(appointment)}
                        >
                          <CardContent sx={{ py: 1.1, px: 1.6, '&:last-child': { pb: 1.1 } }}>
                            <Box display="flex" alignItems="center" justifyContent="space-between" gap={1.25}>
                              <Box>
                                <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#1E3A8A' }}>
                                  {appointment.doctorName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.78rem' }}>
                                  {appointment.details}
                                </Typography>
                              </Box>

                              <Box display="flex" alignItems="center" gap={0.75}>
                                <IconButton size="small" sx={{ p: 0, width: 22, height: 22, backgroundColor: '#FFFFFF', border: '1px solid #D6E2FF', borderRadius: '50%' }}>
                                  <Check size={14} color="#3B82F6" />
                                </IconButton>
                                <IconButton size="small" sx={{ p: 0, width: 22, height: 22, backgroundColor: '#FFFFFF', border: '1px solid #D6E2FF', borderRadius: '50%' }}>
                                  <X size={14} color="#3B82F6" />
                                </IconButton>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Card>
        </Box>

        {/* All Appointments for Selected Day */}
        {/*dayAppointments.length > 0 && (
          <Box mb={4}>
            <Typography
              variant="body1"
              fontWeight={600}
              sx={{ mb: 2, color: '#1F2937', fontSize: '0.9rem' }}
            >
              جميع المواعيد في هذا اليوم ({dayAppointments.length})
            </Typography>
            
            {dayAppointments.map((appointment) => (
              <Card
                key={appointment.id}
                sx={{
                  mb: 2,
                  borderRadius: 2,
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                  border: '1px solid rgba(0, 0, 0, 0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                  }
                }}
                onClick={() => handleAppointmentClick(appointment)}
              >
                <CardContent sx={{ p: 2 }}>
                  <Box display="flex" gap={2} alignItems="center">
                    <Avatar
                      src={appointment.doctorAvatar || undefined}
                      sx={{ width: 48, height: 48 }}
                    />
                    <Box flex={1}>
                      <Typography variant="subtitle1" fontWeight={700} color="#111827" sx={{ fontSize: '0.95rem' }}>
                        {appointment.doctorName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1, lineHeight: 1.45 }}>
                        {appointment.details || 'لا توجد تفاصيل'}
                      </Typography>
                      <Box display="flex" gap={2} alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          الوقت: {appointment.appointmentTime}
                        </Typography>
                        <Chip
                          label={appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'في الانتظار' : appointment.status}
                          size="small"
                          color={appointment.status === 'confirmed' ? 'success' : appointment.status === 'pending' ? 'warning' : 'default'}
                          sx={{ fontSize: '0.7rem' }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )*/}


     {/* Featured Doctors Section */}
       { <Box>
          {featuredDoctors.map((doctor) => (
            <Card
              key={doctor.id}
              sx={{
                mb: 2,
                borderRadius: 3,
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                border: '1px solid rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                }
              }}
              onClick={() => navigate(`/doctors/${doctor.id}`)}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box display="flex" gap={2}>
                  <Avatar
                    src={doctor.avatar}
                    sx={{
                      width: 60,
                      height: 60,
                      border: '2px solid white',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    }}
                  />

                  <Box flex={1}>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600} color="#3B82F6" sx={{ fontSize: '0.95rem', mb: 0.5 }}>
                          {doctor.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                          {doctor.specialty}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="caption" fontWeight={600} color="#1F2937" sx={{ fontSize: '0.75rem' }}>
                          ?
                        </Typography>
                        <IconButton
                          size="small"
                          sx={{
                            backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                            width: 28,
                            height: 28,
                            '&:hover': {
                              backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                            }
                          }}
                        >
                          <Heart
                            size={14}
                            color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                            fill={doctor.isFavorite ? '#EF4444' : 'none'}
                          />
                        </IconButton>
                      </Box>
                    </Box>

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <Star size={12} color="#FACC15" fill="#FACC15" />
                          <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.75rem' }}>
                            {doctor.rating}
                          </Typography>
                        </Box>

                        <Box display="flex" alignItems="center" gap={0.5}>
                          <MessageCircle size={12} color="#6B7280" />
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                            {doctor.consultations}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>}



        {/* Featured Doctors Section */}
        <Box>
          {showDoctor && showDoctor.length > 0 ? (
            showDoctor.map((doctor: any) => (
              <Card
                key={doctor.id}
                sx={{
                  mb: 2,
                  borderRadius: 3,
                  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                  border: '1px solid rgba(0, 0, 0, 0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                  }
                }}
                onClick={() => navigate(`/doctors/${doctor.id}`)}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box display="flex" gap={2}>
                    <Avatar
                      src={doctor.avatar || doctor.doctorAvatar || undefined}
                      sx={{
                        width: 60,
                        height: 60,
                        border: '2px solid white',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      }}
                    />

                    <Box flex={1}>
                      <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={600} color="#3B82F6" sx={{ fontSize: '0.95rem', mb: 0.5 }}>
                            {doctor.fullName || doctor.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                            {doctor.specialization || doctor.specialty}
                          </Typography>
                        </Box>

                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="caption" fontWeight={600} color="#1F2937" sx={{ fontSize: '0.75rem' }}>
                            {doctor.location}
                          </Typography>
                          <IconButton
                            size="small"
                            sx={{
                              backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                              width: 28,
                              height: 28,
                              '&:hover': {
                                backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                              }
                            }}
                          >
                            <Heart
                              size={14}
                              color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                              fill={doctor.isFavorite ? '#EF4444' : 'none'}
                            />
                          </IconButton>
                        </Box>
                      </Box>

                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <Star size={12} color="#FACC15" fill="#FACC15" />
                            <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.75rem' }}>
                              {doctor.rating || 5}
                            </Typography>
                          </Box>

                          <Box display="flex" alignItems="center" gap={0.5}>
                            <MessageCircle size={12} color="#6B7280" />
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                              {doctor.consultations || 0}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary" align="center">
              لا يوجد أطباء متاحون حالياً.
            </Typography>
          )}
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
                      secondary={`${selectedDate.toDateString()} ${weekDates.find(d => new Date(d.date).getDate() === selectedDate.getDate())
                        ?.day} في ${selectedAppointment.time}`}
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
                  onClick={() => {
                    setShowQuickBook(false);
                    handleBookAppointment(doctor.id);
                  }}
                  sx={{ cursor: 'pointer' }}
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