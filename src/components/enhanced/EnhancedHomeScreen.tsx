import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { DoctorCarousel } from '../common/DoctorCarousel';
import { ImageCarousel } from '../common/ImageCarousel';
import { AnimatedButton, FloatingCard } from '../common/StyledComponents';
import { getRandomImage } from '../../services/unsplash';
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

export const EnhancedHomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getUpcomingAppointments } = useAppointmentStore();
  const upcomingAppointments = getUpcomingAppointments();
  
  const [selectedDate, setSelectedDate] = useState(14);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImages, setHeroImages] = useState<string[]>([]);

  // Load hero images
  useEffect(() => {
    const loadHeroImages = async () => {
      const images = await Promise.all([
        getRandomImage('doctor consultation'),
        getRandomImage('medical care'),
        getRandomImage('healthcare technology'),
      ]);
      setHeroImages(images.filter(Boolean) as string[]);
    };
    
    loadHeroImages();
  }, []);

  // Generate dates for the week
  const generateWeekDates = () => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dates = [9, 10, 11, 12, 13, 14];
    return days.map((day, index) => ({
      day,
      date: dates[index],
      isSelected: dates[index] === selectedDate,
      isToday: dates[index] === 11,
    }));
  };

  const weekDates = generateWeekDates();

  // Featured doctors with enhanced data
  const featuredDoctors = [
    {
      id: '1',
      name: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      location: 'Downtown Medical Center',
      price: 150,
      isFavorite: true,
    },
    {
      id: '2',
      name: 'Dr. Alexander Bennett, Ph.D.',
      specialty: 'Dermato-Genetics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 4.5,
      location: 'City Health Plaza',
      price: 120,
      isFavorite: false,
    },
    {
      id: '3',
      name: 'Dr. Sophia Martinez, Ph.D.',
      specialty: 'Cosmetic Bioengineering',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
      rating: 5,
      location: 'Advanced Dermatology Clinic',
      price: 200,
      isFavorite: false,
    },
  ];

  const handleQuickSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/doctors?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/doctors');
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

        {/* Hero Image Carousel */}
        {heroImages.length > 0 && (
          <Box mb={4}>
            <ImageCarousel 
              images={heroImages}
              height={200}
              autoplay={true}
              navigation={false}
              pagination={true}
            />
          </Box>
        )}

        {/* Quick Actions */}
        <Box display="flex" gap={2} mb={4}>
          <AnimatedButton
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
              }
            }}
          >
            Doctors
          </AnimatedButton>
          <AnimatedButton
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
              }
            }}
          >
            Favorite
          </AnimatedButton>
          <AnimatedButton
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => navigate('/appointments/book')}
            sx={{
              borderRadius: 3,
              textTransform: 'none',
              backgroundColor: '#10B981',
              fontWeight: 500,
              px: 3,
              py: 1,
              '&:hover': { 
                backgroundColor: '#059669',
              }
            }}
          >
            Book
          </AnimatedButton>
        </Box>

        {/* Enhanced Search Bar */}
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

        {/* Doctor Carousel */}
        <DoctorCarousel 
          doctors={featuredDoctors}
          title="Available Doctors"
        />

        {/* Quick Stats */}
        <Box display="flex" gap={2} mb={4}>
          <FloatingCard sx={{ flex: 1, p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h4" fontWeight={700} color="#3B82F6">
              {upcomingAppointments.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Upcoming
            </Typography>
          </FloatingCard>
          
          <FloatingCard sx={{ flex: 1, p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h4" fontWeight={700} color="#10B981">
              {featuredDoctors.filter(d => d.isFavorite).length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Favorites
            </Typography>
          </FloatingCard>
          
          <FloatingCard sx={{ flex: 1, p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h4" fontWeight={700} color="#F59E0B">
              24/7
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Support
            </Typography>
          </FloatingCard>
        </Box>
      </Container>
    </Box>
  );
};