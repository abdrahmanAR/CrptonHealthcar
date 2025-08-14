import React, { useState, useEffect } from 'react';
import './DoctorAppointmentBooking.css';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Avatar,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextareaAutosize,
  Chip,
  Rating,
  Divider,
  Paper,
  Alert,
  Snackbar,
  Tooltip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Star,
  CheckCircle,
  AlertCircle,
  Info,
  User,
  CreditCard,
  DollarSign,
  FileText,
  Video,
  Monitor,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Heart,
  Share2,
} from 'lucide-react';
import { useDoctorStore } from '../../store/doctorStore';
import { useAppointmentStore } from '../../store/appointmentStore';

interface TimeSlot {
  time: string;
  available: boolean;
  price?: number;
}

interface InsuranceProvider {
  id: string;
  name: string;
}

interface AppointmentForm {
  patientName: string;
  email: string;
  phone: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: 'in-person' | 'telehealth';
  insuranceProvider: string;
  reason: string;
}

export const DoctorAppointmentBooking: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const { getDoctorById } = useDoctorStore();
  const { createAppointment } = useAppointmentStore();
  
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  const [formData, setFormData] = useState<AppointmentForm>({
    patientName: '',
    email: '',
    phone: '',
    appointmentDate: '',
    appointmentTime: '',
    appointmentType: 'in-person',
    insuranceProvider: '',
    reason: '',
  });

  // Sample doctor data
  const doctor = {
    id: '1',
    name: 'Dr. Sarah Johnson, M.D.',
    specialty: 'Cardiology',
    avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
    rating: 4.8,
    reviewCount: 234,
    location: 'Heart & Vascular Institute',
    experience: '18 years',
    qualifications: 'Board Certified Cardiologist, Harvard Medical School',
    approach: 'Patient-centered care with focus on preventive cardiology and lifestyle modifications',
    consultationDuration: '45 minutes',
    consultationFee: '$200',
  };

  const insuranceProviders: InsuranceProvider[] = [
    { id: '1', name: 'Blue Cross Blue Shield' },
    { id: '2', name: 'Aetna' },
    { id: '3', name: 'Cigna' },
    { id: '4', name: 'UnitedHealth' },
    { id: '5', name: 'Medicare' },
    { id: '6', name: 'Medicaid' },
    { id: '7', name: 'Self Pay' },
  ];

  const timeSlots: TimeSlot[] = [
    { time: '09:00 AM', available: true, price: 200 },
    { time: '10:00 AM', available: false, price: 200 },
    { time: '11:00 AM', available: true, price: 200 },
    { time: '02:00 PM', available: true, price: 200 },
    { time: '03:00 PM', available: false, price: 200 },
    { time: '04:00 PM', available: true, price: 200 },
    { time: '05:00 PM', available: true, price: 200 },
  ];

  const availableDates = [
    '2024-01-15', '2024-01-16', '2024-01-17', '2024-01-18', '2024-01-19'
  ];

  const handleInputChange = (field: keyof AppointmentForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setFormData(prev => ({ ...prev, appointmentDate: date }));
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setFormData(prev => ({ ...prev, appointmentTime: time }));
  };

  const handleSubmit = async () => {
    if (!formData.patientName || !formData.email || !formData.phone || 
        !formData.appointmentDate || !formData.appointmentTime || !formData.reason) {
      setSnackbar({
        open: true,
        message: 'Please fill in all required fields',
        severity: 'error',
      });
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Add appointment to store
      await createAppointment({
        id: Date.now().toString(),
        doctorId: id || '1',
        patientName: formData.patientName,
        date: formData.appointmentDate,
        time: formData.appointmentTime,
        type: formData.appointmentType,
        status: 'pending',
        reason: formData.reason,
      });

      setShowSuccessDialog(true);
      setSnackbar({
        open: true,
        message: 'Appointment booked successfully!',
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to book appointment. Please try again.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <Box className="doctor-appointment-booking">
      {/* Header */}
      <Box className="booking-header">
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <IconButton 
              onClick={() => navigate(-1)}
              sx={{ color: 'white', mr: 2 }}
            >
              <ArrowLeft size={24} />
            </IconButton>
            <Typography variant="h4" component="h1">
              Book Appointment
            </Typography>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Left Column - Doctor Info & Form */}
          <Box sx={{ width: '100%', '@media (min-width: 1200px)': { width: '66.666667%' } }}>
            {/* Doctor Header Section */}
            <Card className="doctor-profile-card" sx={{ mb: 4, overflow: 'visible' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 3 }}>
                  <Avatar
                    src={doctor.avatar}
                    className="doctor-avatar"
                    sx={{ width: 120, height: 120, mb: isMobile ? 2 : 0 }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      {doctor.name}
                    </Typography>
                    <Typography variant="h6" className="doctor-specialty" gutterBottom>
                      {doctor.specialty}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Rating value={doctor.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {doctor.rating} ({doctor.reviewCount} reviews)
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <MapPin size={16} style={{ marginRight: 8 }} />
                      <Typography variant="body2">{doctor.location}</Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Clock size={16} style={{ marginRight: 8 }} />
                      <Typography variant="body2">{doctor.experience} experience</Typography>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {doctor.qualifications}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary">
                      {doctor.approach}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Appointment Form Section */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" component="h3" gutterBottom>
                  Appointment Details
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, '@media (min-width: 600px)': { flexDirection: 'row' } }}>
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        label="Patient Full Name *"
                        value={formData.patientName}
                        onChange={(e) => handleInputChange('patientName', e.target.value)}
                        placeholder="Enter your full name"
                        required
                      />
                    </Box>
                    
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        label="Email Address *"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="Enter your email"
                        required
                      />
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, '@media (min-width: 600px)': { flexDirection: 'row' } }}>
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        label="Phone Number *"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="Enter your phone number"
                        required
                      />
                    </Box>
                    
                    <Box sx={{ flex: 1 }}>
                      <FormControl fullWidth>
                        <InputLabel>Appointment Type *</InputLabel>
                        <Select
                          value={formData.appointmentType}
                          label="Appointment Type *"
                          onChange={(e) => handleInputChange('appointmentType', e.target.value)}
                        >
                          <MenuItem value="in-person">
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <User size={16} style={{ marginRight: 8 }} />
                              In-Person Visit
                            </Box>
                          </MenuItem>
                          <MenuItem value="telehealth">
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Video size={16} style={{ marginRight: 8 }} />
                              Telehealth Visit
                            </Box>
                          </MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, '@media (min-width: 600px)': { flexDirection: 'row' } }}>
                    <Box sx={{ flex: 1 }}>
                      <FormControl fullWidth>
                        <InputLabel>Insurance Provider</InputLabel>
                        <Select
                          value={formData.insuranceProvider}
                          label="Insurance Provider"
                          onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
                        >
                          {insuranceProviders.map((provider) => (
                            <MenuItem key={provider.id} value={provider.id}>
                              {provider.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                    
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        label="Reason for Visit / Symptoms *"
                        multiline
                        rows={4}
                        value={formData.reason}
                        onChange={(e) => handleInputChange('reason', e.target.value)}
                        placeholder="Please describe your symptoms or reason for the visit"
                        required
                      />
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Date Selection */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" component="h3" gutterBottom>
                  Select Date
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {availableDates.map((date) => {
                    const dateObj = new Date(date);
                    const isSelected = selectedDate === date;
                    const isToday = date === new Date().toISOString().split('T')[0];
                    
                    return (
                      <Button
                        key={date}
                        variant={isSelected ? 'contained' : 'outlined'}
                        onClick={() => handleDateChange(date)}
                        sx={{
                          minWidth: 120,
                          height: 80,
                          flexDirection: 'column',
                          borderColor: isToday ? 'primary.main' : undefined,
                          borderWidth: isToday ? 2 : 1,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                        </Typography>
                        <Typography variant="h6">
                          {dateObj.getDate()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                        </Typography>
                      </Button>
                    );
                  })}
                </Box>
              </CardContent>
            </Card>

            {/* Time Selection */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" component="h3" gutterBottom>
                  Select Time
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  {timeSlots.map((slot) => (
                    <Box key={slot.time} sx={{ 
                      width: 'calc(50% - 4px)', 
                      '@media (min-width: 600px)': { width: 'calc(25% - 6px)' },
                      '@media (min-width: 900px)': { width: 'calc(25% - 6px)' }
                    }}>
                      <Button
                        fullWidth
                        variant={selectedTime === slot.time ? 'contained' : 'outlined'}
                        disabled={!slot.available}
                        onClick={() => handleTimeSelect(slot.time)}
                        sx={{
                          height: 60,
                          position: 'relative',
                          opacity: slot.available ? 1 : 0.5,
                        }}
                      >
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="body2" component="div">
                            {slot.time}
                          </Typography>
                          {slot.price && (
                            <Typography variant="caption" color="text.secondary">
                              ${slot.price}
                            </Typography>
                          )}
                        </Box>
                        {!slot.available && (
                          <Chip
                            label="Booked"
                            size="small"
                            color="error"
                            sx={{ position: 'absolute', top: -8, right: -8 }}
                          />
                        )}
                      </Button>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={loading || !selectedDate || !selectedTime}
                sx={{
                  px: 6,
                  py: 2,
                  fontSize: '1.1rem',
                  minWidth: 200,
                }}
              >
                {loading ? 'Booking...' : 'Book Appointment'}
              </Button>
            </Box>
          </Box>

          {/* Right Column - Info & Availability */}
          <Box sx={{ width: '100%', '@media (min-width: 1200px)': { width: '33.333333%' } }}>
            {/* Quick Info */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Quick Information
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Clock size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      Duration: {doctor.consultationDuration}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <DollarSign size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      Fee: {doctor.consultationFee}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MapPin size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      Location: {doctor.location}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Required Documents */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Required Documents
                </Typography>
                
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <FileText size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Government ID" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <CreditCard size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Insurance Card (if applicable)" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FileText size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Medical History" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FileText size={16} />
                    </ListItemIcon>
                    <ListItemText primary="List of Current Medications" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Telehealth Instructions */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Telehealth Instructions
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph>
                  For telehealth appointments, please ensure you have:
                </Typography>
                
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <Monitor size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Stable internet connection" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Video size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Working camera and microphone" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <MapPin size={16} />
                    </ListItemIcon>
                    <ListItemText primary="Private, quiet environment" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Policies */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Policies
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph>
                  <strong>Cancellation:</strong> 24 hours notice required
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph>
                  <strong>Rescheduling:</strong> Available up to 2 hours before appointment
                </Typography>
                
                <Typography variant="body2" color="text.secondary">
                  <strong>Late Arrival:</strong> May result in shortened consultation
                </Typography>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Contact Information
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Phone size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      (555) 123-4567
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Mail size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      appointments@heartinstitute.com
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MapPin size={16} style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      123 Medical Center Dr, Suite 100
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Social Media */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  Follow Us
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <IconButton color="primary">
                    <Facebook size={20} />
                  </IconButton>
                  <IconButton color="primary">
                    <Twitter size={20} />
                  </IconButton>
                  <IconButton color="primary">
                    <Instagram size={20} />
                  </IconButton>
                  <IconButton color="primary">
                    <Linkedin size={20} />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Container>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onClose={() => setShowSuccessDialog(false)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CheckCircle color="success" size={24} style={{ marginRight: 8 }} />
            Appointment Booked Successfully!
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            Your appointment has been confirmed for {formData.appointmentDate} at {formData.appointmentTime}.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            You will receive a confirmation email shortly. Please arrive 15 minutes before your scheduled time.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSuccessDialog(false)}>
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => navigate('/appointments')}
          >
            View Appointments
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
