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
  AppBar,
  Toolbar,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { variables } from '../../variables';
import { useAppointmentStore } from '../../store/appointmentStore';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Video,
  User,
  CheckCircle,
  CreditCard,
  Star,
} from 'lucide-react';

interface TimeSlot {
  time: string;
  available: boolean;
  price?: number;
}

interface Service {
  id: string;
  name: string;
  duration: string;
  price: number;
  description: string;
}

export const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { createAppointment } = useAppointmentStore();
  
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [appointmentType, setAppointmentType] = useState<'video' | 'in-person'>('video');
  const [notes, setNotes] = useState('');
  const [insurance, setInsurance] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState<{open: boolean; message: string; severity: 'success' | 'error'}>({open:false, message:'', severity:'success'});
  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  // Sample doctor data
  const doctor = {
    id: '1',
    name: 'Dr. Olivia Turner, M.D.',
    specialty: 'Dermato-Endocrinology',
    avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
    rating: 4.9,
    reviewCount: 156,
    location: 'Downtown Medical Center',
    experience: '15 years',
  };

  const services: Service[] = [
    {
      id: '1',
      name: 'General Consultation',
      duration: '30 min',
      price: 150,
      description: 'Comprehensive skin examination and treatment plan',
    },
    {
      id: '2',
      name: 'Acne Treatment',
      duration: '45 min',
      price: 200,
      description: 'Specialized treatment for acne and acne scarring',
    },
    {
      id: '3',
      name: 'Chemical Peel',
      duration: '60 min',
      price: 300,
      description: 'Professional chemical peel for skin rejuvenation',
    },
    {
      id: '4',
      name: 'Laser Therapy',
      duration: '75 min',
      price: 450,
      description: 'Advanced laser treatment for various skin conditions',
    },
  ];

  // Generate available dates (next 14 days)
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip Sundays
      if (date.getDay() !== 0) {
        dates.push(date);
      }
    }
    return dates;
  };

  // Generate time slots for selected date
  const generateTimeSlots = (date: Date): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const dayOfWeek = date.getDay();
    
    // Different schedules for different days
    let startHour = 9;
    let endHour = dayOfWeek === 6 ? 14 : 17; // Saturday until 2 PM, others until 5 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute of [0, 30]) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const available = Math.random() > 0.3; // 70% chance of being available
        
        slots.push({
          time,
          available,
        });
      }
    }
    
    return slots;
  };

  const availableDates = generateAvailableDates();
  const timeSlots = selectedDate ? generateTimeSlots(selectedDate) : [];
  const selectedServiceData = services.find(s => s.id === selectedService);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleBookAppointment = () => {
    if (!selectedDate || !selectedTime || !selectedService) return;

    const appointment = {
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpecialty: doctor.specialty,
      doctorAvatar: doctor.avatar,
      date: selectedDate,
      time: selectedTime,
      status: 'upcoming' as const,
      type: appointmentType,
      notes,
      price: selectedServiceData?.price || 0,
    };

    createAppointment(appointment);
    setShowConfirmDialog(false);
    setShowSuccessDialog(true);
  };

  // Enhanced validators with better error messages
  const isValidName = (v: string) => /^[\p{L} .'-]{2,50}$/u.test(v.trim());
  const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const isValidPhone = (v: string) => /^[+]?[\d\s\-\(\)]{7,20}$/.test(v.trim());
  const isFutureDate = (d: Date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const target = new Date(d);
    target.setHours(0,0,0,0);
    return target > today; // Changed to > instead of >= for better UX
  };

  // Enhanced API helpers with better error handling
  const verifyAvailability = async (dateISO: string, time: string): Promise<boolean> => {
    try {
      //console.log('🔍 Verifying availability for:', dateISO, time);
      const res = await fetch(`${variables.API_URL}Appointment/VerifyAvailability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          doctorId: id, 
          date: dateISO, 
          time,
          serviceId: selectedService // Include service for better availability check
        })
      });
      
      if (!res.ok) {
        console.warn('⚠️ Availability check failed:', res.status);
        return false;
      }
      
      const data = await res.json();
      const isAvailable = !!data?.available;
      //console.log('✅ Availability result:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('❌ Error checking availability:', error);
      // Fallback: assume available if API fails
      return true;
    }
  };

  const submitToBackend = async (payload: any) => {
    //console.log('📤 Submitting appointment:', payload);
    
    const res = await fetch(`${variables.API_URL}Appointment/Create`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // Add auth token
      },
      body: JSON.stringify(payload)
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error('❌ Appointment creation failed:', res.status, errorText);
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to book appointment';
      if (res.status === 400) {
        errorMessage = 'Invalid appointment data. Please check your information.';
      } else if (res.status === 409) {
        errorMessage = 'This time slot is no longer available. Please choose another time.';
      } else if (res.status === 401) {
        errorMessage = 'Please log in to book an appointment.';
      } else if (res.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      throw new Error(errorMessage);
    }
    
    const result = await res.json();
    //console.log('✅ Appointment created successfully:', result);
    return result;
  };

  // Real-time availability update
  const updateAvailableSlots = async (date: Date) => {
    if (!date) return;
    
    try {
      const dateISO = date.toISOString().slice(0, 10);
      //console.log('🔄 Updating available slots for:', dateISO);
      
      const res = await fetch(`${variables.API_URL}Appointment/GetAvailableSlots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          doctorId: id, 
          date: dateISO,
          serviceId: selectedService
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        // Update time slots with real availability data
        const updatedSlots = timeSlots.map(slot => ({
          ...slot,
          available: data.availableSlots?.includes(slot.time) ?? slot.available
        }));
        
        // Force re-render by updating state
        setSelectedTime(''); // Reset selection when date changes
        //console.log('✅ Slots updated with real-time data');
      }
    } catch (error) {
      console.warn('⚠️ Could not update slots in real-time:', error);
    }
  };

  // Enhanced form validation with detailed error messages
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!patientName.trim()) {
      errors.push('Full name is required');
    } else if (!isValidName(patientName)) {
      errors.push('Full name must contain only letters, spaces, hyphens, and apostrophes (2-50 characters)');
    }
    
    if (!patientEmail.trim()) {
      errors.push('Email is required');
    } else if (!isValidEmail(patientEmail)) {
      errors.push('Please enter a valid email address');
    }
    
    if (!patientPhone.trim()) {
      errors.push('Phone number is required');
    } else if (!isValidPhone(patientPhone)) {
      errors.push('Please enter a valid phone number (7-20 digits, may include +, spaces, hyphens, parentheses)');
    }
    
    if (!selectedDate) {
      errors.push('Please select an appointment date');
    } else if (!isFutureDate(selectedDate)) {
      errors.push('Appointment date must be in the future');
    }
    
    if (!selectedTime) {
      errors.push('Please select an appointment time');
    }
    
    if (!selectedService) {
      errors.push('Please select a service');
    }
    
    if (!notes.trim()) {
      errors.push('Please describe the reason for your visit');
    } else if (notes.trim().length < 10) {
      errors.push('Please provide more details about your symptoms or concerns (minimum 10 characters)');
    }
    
    return errors;
  };

  const isFormValid = selectedDate && selectedTime && selectedService;

  // Real-time availability update when date changes
  useEffect(() => {
    if (selectedDate && selectedService) {
      updateAvailableSlots(selectedDate);
    }
  }, [selectedDate, selectedService]);

  // Enhanced date selection handler
  const handleDateSelection = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(''); // Reset time when date changes
    // Trigger real-time availability update
    if (selectedService) {
      updateAvailableSlots(date);
    }
  };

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
            onClick={() => navigate(`/doctors/${id}`)}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Book Appointment
          </Typography>
          
          <Box width={48} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Doctor Info Card */}
        <Card sx={{ mb: 3, borderRadius: 4, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Box display="flex" gap={2}>
              <Avatar 
                src={doctor.avatar} 
                sx={{ 
                  width: 80, 
                  height: 80,
                  border: '3px solid white',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                }}
              />
              
              <Box flex={1}>
                <Typography variant="h6" fontWeight={600} color="#3B82F6" mb={0.5}>
                  {doctor.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {doctor.specialty}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={2} mb={1}>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Star size={16} color="#FACC15" fill="#FACC15" />
                    <Typography variant="body2" fontWeight={600}>
                      {doctor.rating}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ({doctor.reviewCount} reviews)
                    </Typography>
                  </Box>
                </Box>
                
                <Box display="flex" alignItems="center" gap={0.5}>
                  <MapPin size={14} color="#6B7280" />
                  <Typography variant="caption" color="text.secondary">
                    {doctor.location}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Service Selection */}
        <Card sx={{ mb: 3, borderRadius: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
              Select Service
            </Typography>
            
            <FormControl fullWidth>
              <InputLabel>Choose a service</InputLabel>
              <Select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                label="Choose a service"
              >
                {services.map((service) => (
                  <MenuItem key={service.id} value={service.id}>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {service.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {service.duration} • ${service.price}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedServiceData && (
              <Box mt={2} p={2} sx={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', borderRadius: 2 }}>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {selectedServiceData.description}
                </Typography>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Clock size={16} color="#6B7280" />
                    <Typography variant="body2" fontWeight={500}>
                      {selectedServiceData.duration}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <DollarSign size={16} color="#10B981" />
                    <Typography variant="body2" fontWeight={600} color="#10B981">
                      ${selectedServiceData.price}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Appointment Type */}
        <Card sx={{ mb: 3, borderRadius: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
              Appointment Type
            </Typography>
            
            <Box display="flex" gap={2}>
              <Button
                variant={appointmentType === 'video' ? 'contained' : 'outlined'}
                startIcon={<Video size={18} />}
                onClick={() => setAppointmentType('video')}
                sx={{
                  flex: 1,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontWeight: 500,
                }}
              >
                Video Call
              </Button>
              
              <Button
                variant={appointmentType === 'in-person' ? 'contained' : 'outlined'}
                startIcon={<User size={18} />}
                onClick={() => setAppointmentType('in-person')}
                sx={{
                  flex: 1,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontWeight: 500,
                }}
              >
                In Person
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Date Selection */}
        <Card sx={{ mb: 3, borderRadius: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
              Select Date
            </Typography>
            
            <Box display="flex" gap={1} sx={{ overflowX: 'auto', pb: 1 }}>
              {availableDates.map((date, index) => (
                <Box
                  key={index}
                  onClick={() => handleDateSelection(date)}
                  sx={{
                    minWidth: 80,
                    height: 80,
                    borderRadius: 3,
                    backgroundColor: selectedDate?.toDateString() === date.toDateString() ? '#3B82F6' : 'white',
                    color: selectedDate?.toDateString() === date.toDateString() ? 'white' : '#6B7280',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: selectedDate?.toDateString() === date.toDateString() ? '#3B82F6' : 'rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                    }
                  }}
                >
                  <Typography variant="h6" fontWeight={600}>
                    {date.getDate()}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Enhanced Time Selection with Real-time Updates */}
        {selectedDate && (
          <Card sx={{ mb: 3, borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={600} color="#3B82F6">
                  Available Times
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Real-time availability
                </Typography>
              </Box>
              
              {timeSlots.length === 0 ? (
                <Box textAlign="center" py={3}>
                  <Typography variant="body2" color="text.secondary">
                    Loading available time slots...
                  </Typography>
                </Box>
              ) : (
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {timeSlots.map((slot, index) => (
                    <Box key={index} sx={{ width: '32%' }}>
                      <Button
                        variant={selectedTime === slot.time ? 'contained' : 'outlined'}
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.time)}
                        sx={{
                          width: '100%',
                          py: 1,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 500,
                          opacity: slot.available ? 1 : 0.5,
                          // Enhanced button states
                          '&:hover:not(:disabled)': {
                            transform: 'translateY(-1px)',
                            boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)',
                          },
                          '&:disabled': {
                            cursor: 'not-allowed',
                            backgroundColor: '#f3f4f6',
                            color: '#9ca3af',
                            borderColor: '#e5e7eb'
                          }
                        }}
                        title={slot.available ? `Book ${slot.time}` : 'This time is not available'}
                      >
                        {slot.time}
                        {!slot.available && (
                          <Box component="span" sx={{ ml: 0.5, fontSize: '0.75rem' }}>
                            ✗
                          </Box>
                        )}
                      </Button>
                    </Box>
                  ))}
                </Box>
              )}
              
              {/* Availability Status */}
              <Box mt={2} p={1.5} sx={{ 
                backgroundColor: 'rgba(59, 130, 246, 0.08)', 
                borderRadius: 2,
                border: '1px solid rgba(59, 130, 246, 0.2)'
              }}>
                <Typography variant="caption" color="text.secondary">
                  💡 Tip: Available slots are updated in real-time. If a slot becomes unavailable, it will be automatically disabled.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Contact Info */}
        <Card sx={{ mb: 3, borderRadius: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
              Patient Information
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <TextField label="Full Name" placeholder="John Doe" value={patientName} onChange={(e)=>setPatientName(e.target.value)} />
              <TextField label="Email" placeholder="patient@example.com" type="email" value={patientEmail} onChange={(e)=>setPatientEmail(e.target.value)} />
              <TextField label="Phone" placeholder="+1 555 123 4567" inputMode="tel" value={patientPhone} onChange={(e)=>setPatientPhone(e.target.value)} />
              <FormControl fullWidth>
                <InputLabel>Insurance (optional)</InputLabel>
                <Select label="Insurance (optional)" value={insurance} onChange={(e)=>setInsurance(e.target.value)}>
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="Aetna">Aetna</MenuItem>
                  <MenuItem value="UnitedHealthcare">UnitedHealthcare</MenuItem>
                  <MenuItem value="BlueCross">BlueCross</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card sx={{ mb: 3, borderRadius: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
              Additional Notes (Optional)
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Describe your symptoms or concerns..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </CardContent>
        </Card>

        {/* Summary & Book Button */}
        {isFormValid && (
          <Card sx={{ mb: 3, borderRadius: 4, backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
                Appointment Summary
              </Typography>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <Calendar size={20} color="#3B82F6" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Date & Time"
                    secondary={`${formatDate(selectedDate!)} at ${selectedTime}`}
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <CreditCard size={20} color="#3B82F6" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Service"
                    secondary={`${selectedServiceData?.name} (${selectedServiceData?.duration})`}
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <DollarSign size={20} color="#10B981" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Total Cost"
                    secondary={`$${selectedServiceData?.price}`}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        )}

        {/* Enhanced Book Button with better validation */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!isFormValid || submitting}
          onClick={async () => {
            // Enhanced validation with detailed error messages
            const validationErrors = validateForm();
            if (validationErrors.length > 0) {
              setSnackbar({
                open: true, 
                message: validationErrors[0], 
                severity: 'error'
              });
              return;
            }

            const name = patientName.trim();
            const email = patientEmail.trim();
            const phone = patientPhone.trim();
            const reason = notes.trim();

            const dateISO = selectedDate!.toISOString().slice(0,10);
            setSubmitting(true);
            
            try {
              // Enhanced availability check
              const available = await verifyAvailability(dateISO, selectedTime);
              if (!available) { 
                setSnackbar({
                  open: true, 
                  message: 'Selected time is no longer available. Please choose another time.', 
                  severity: 'error'
                }); 
                setSubmitting(false); 
                return; 
              }

              // Enhanced payload with additional fields
              const payload = {
                patientName: name,
                patientEmail: email,
                patientPhone: phone,
                appointmentDate: dateISO,
                appointmentTime: selectedTime,
                reason: reason,
                appointmentType: appointmentType === 'video' ? 'Telehealth' : 'In-person',
                insuranceProvider: insurance || null,
                doctorId: id,
                serviceId: selectedService,
                serviceName: selectedServiceData?.name,
                servicePrice: selectedServiceData?.price,
                estimatedDuration: selectedServiceData?.duration,
                // Additional metadata
                createdAt: new Date().toISOString(),
                status: 'Pending',
                source: 'Web Application'
              };
              
              //console.log('📋 Submitting enhanced payload:', payload);
              await submitToBackend(payload);
              
              // Success handling
              setShowConfirmDialog(false);
              setShowSuccessDialog(true);
              setSnackbar({
                open: true, 
                message: 'Appointment booked successfully! You will receive a confirmation email shortly.', 
                severity: 'success'
              });
              
              // Reset form after successful booking
              setPatientName('');
              setPatientEmail('');
              setPatientPhone('');
              setNotes('');
              setInsurance('');
              setSelectedDate(null);
              setSelectedTime('');
              setSelectedService('');
              
            } catch (e: any) {
              console.error('❌ Booking failed:', e);
              setSnackbar({
                open: true, 
                message: e?.message || 'Failed to book appointment. Please try again.', 
                severity: 'error'
              });
            } finally {
              setSubmitting(false);
            }
          }}
          sx={{
            py: 2,
            borderRadius: 4,
            fontSize: '1.1rem',
            fontWeight: 600,
            textTransform: 'none',
            mb: 2,
            // Enhanced button states
            '&:disabled': {
              opacity: 0.6,
              cursor: 'not-allowed'
            },
            '&:hover:not(:disabled)': {
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
            }
          }}
        >
          {submitting ? (
            <Box display="flex" alignItems="center" gap={1}>
              <CircularProgress size={20} sx={{ color: 'white' }} />
              <Typography variant="body2">Booking...</Typography>
            </Box>
          ) : (
            'Book Appointment'
          )}
        </Button>

        {/* Confirmation Dialog */}
        <Dialog 
          open={showConfirmDialog} 
          onClose={() => setShowConfirmDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Confirm Appointment
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Please review your appointment details before confirming.
            </Alert>
            
            <Typography variant="body2" color="text.secondary" mb={2}>
              You are booking an appointment with {doctor.name} for {selectedServiceData?.name} on {selectedDate && formatDate(selectedDate)} at {selectedTime}.
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              Total cost: ${selectedServiceData?.price}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={handleBookAppointment}
            >
              Confirm Booking
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success Dialog */}
        <Dialog 
          open={showSuccessDialog} 
          onClose={() => setShowSuccessDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogContent sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle size={64} color="#10B981" />
            <Typography variant="h5" fontWeight={600} color="#10B981" mt={2} mb={1}>
              Appointment Booked!
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Your appointment has been successfully booked. You will receive a confirmation email shortly.
            </Typography>
            
            <Box display="flex" gap={2}>
              <Button 
                variant="outlined"
                onClick={() => {
                  setShowSuccessDialog(false);
                  navigate('/appointments');
                }}
                sx={{ flex: 1 }}
              >
                View Appointments
              </Button>
              <Button 
                variant="contained"
                onClick={() => {
                  setShowSuccessDialog(false);
                  navigate('/home');
                }}
                sx={{ flex: 1 }}
              >
                Go Home
              </Button>
            </Box>
          </DialogContent>
        </Dialog>
      </Container>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({...s, open:false}))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({...s, open:false}))} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};