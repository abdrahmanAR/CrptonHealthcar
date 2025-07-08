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
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDoctorStore } from '../../store/doctorStore';
import { 
  ArrowLeft, 
  Search, 
  Settings,
  Info,
  Calendar,
  MessageCircle,
  Heart,
  Star,
} from 'lucide-react';

export const DoctorsList: React.FC = () => {
  const navigate = useNavigate();
  const { doctors, toggleFavorite } = useDoctorStore();
  
  const [sortBy, setSortBy] = useState('A-Z');
  
  const sortOptions = [
    { label: 'A-Z', value: 'A-Z' },
    { label: '★', value: 'rating' },
    { label: '♡', value: 'favorites' },
    { label: '📍', value: 'location' },
    { label: '⏰', value: 'time' },
  ];

  // Featured doctors with updated data to match the image
  const featuredDoctors = [
    {
      id: '1',
      name: 'Dr. Alexander Bennett, Ph.D.',
      specialty: 'Dermato-Genetics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.5,
      consultations: 40,
      isFavorite: false,
    },
    {
      id: '2',
      name: 'Dr. Michael Davidson, M.D.',
      specialty: 'Solar Dermatology',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.8,
      consultations: 90,
      isFavorite: false,
    },
    {
      id: '3',
      name: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 5.0,
      consultations: 60,
      isFavorite: true,
    },
    {
      id: '4',
      name: 'Dr. Sophia Martinez, Ph.D.',
      specialty: 'Cosmetic Bioengineering',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 5.0,
      consultations: 150,
      isFavorite: false,
    },
  ];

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
            Doctors
          </Typography>
          
          <Box display="flex" gap={1}>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Search size={24} />
            </IconButton>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Settings size={24} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Sort By Section */}
        <Box mb={3}>
          <Typography variant="body2" color="text.secondary" mb={1}>
            Sort By
          </Typography>
          <Box display="flex" gap={1} sx={{ overflowX: 'auto', pb: 1 }}>
            {sortOptions.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                onClick={() => setSortBy(option.value)}
                sx={{
                  backgroundColor: sortBy === option.value ? '#3B82F6' : 'rgba(59, 130, 246, 0.1)',
                  color: sortBy === option.value ? 'white' : '#3B82F6',
                  borderRadius: 2,
                  minWidth: 50,
                  height: 36,
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  '&:hover': {
                    backgroundColor: sortBy === option.value ? '#2563EB' : 'rgba(59, 130, 246, 0.2)',
                  }
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Doctors List */}
        <Box>
          {featuredDoctors.map((doctor) => (
            <Card 
              key={doctor.id}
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
                    src={doctor.avatar} 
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
                          {doctor.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mb={2}>
                          {doctor.specialty}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Info size={16} />}
                        onClick={() => navigate(`/doctors/${doctor.id}`)}
                        sx={{
                          backgroundColor: '#3B82F6',
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 500,
                          px: 2,
                          '&:hover': { backgroundColor: '#2563EB' }
                        }}
                      >
                        Info
                      </Button>
                      
                      <Box display="flex" alignItems="center" gap={1}>
                        <IconButton 
                          size="small"
                          sx={{ 
                            backgroundColor: 'white',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                            '&:hover': { backgroundColor: '#F9FAFB' }
                          }}
                        >
                          <Calendar size={16} color="#6B7280" />
                        </IconButton>
                        
                        <Box 
                          sx={{
                            backgroundColor: 'white',
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                          }}
                        >
                          <Star size={14} color="#FACC15" fill="#FACC15" />
                          <Typography variant="caption" fontWeight={500}>
                            {doctor.rating}
                          </Typography>
                        </Box>
                        
                        <Box 
                          sx={{
                            backgroundColor: 'white',
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                          }}
                        >
                          <MessageCircle size={14} color="#6B7280" />
                          <Typography variant="caption" fontWeight={500}>
                            {doctor.consultations}
                          </Typography>
                        </Box>
                        
                        <IconButton 
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(doctor.id);
                          }}
                          sx={{ 
                            backgroundColor: 'white',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                            '&:hover': { backgroundColor: '#F9FAFB' }
                          }}
                        >
                          <Heart 
                            size={16} 
                            color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                            fill={doctor.isFavorite ? '#EF4444' : 'none'}
                          />
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
};