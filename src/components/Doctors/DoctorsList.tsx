import React, { useState, useMemo } from 'react';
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
  TextField,
  InputAdornment,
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
  MapPin,
  Clock,
} from 'lucide-react';

export const DoctorsList: React.FC = () => {
  const navigate = useNavigate();
  const { doctors, toggleFavorite } = useDoctorStore();
  
  const [sortBy, setSortBy] = useState('A-Z');
  const [searchQuery, setSearchQuery] = useState('');
  
  const sortOptions = [
    { label: 'A-Z', value: 'A-Z', icon: '🔤' },
    { label: '★', value: 'rating', icon: '⭐' },
    { label: '♡', value: 'favorites', icon: '❤️' },
    { label: '📍', value: 'location', icon: '📍' },
    { label: '⏰', value: 'time', icon: '⏰' },
  ];

  // Enhanced doctors data with more properties for sorting
  const enhancedDoctors = [
    {
      id: '1',
      name: 'Dr. Alexander Bennett, Ph.D.',
      specialty: 'Dermato-Genetics',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.5,
      consultations: 40,
      isFavorite: false,
      location: 'New York Medical Center',
      nextAvailable: 'Today 2:00 PM',
      experience: 8,
      price: 120,
    },
    {
      id: '2',
      name: 'Dr. Michael Davidson, M.D.',
      specialty: 'Solar Dermatology',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.8,
      consultations: 90,
      isFavorite: false,
      location: 'Downtown Clinic',
      nextAvailable: 'Tomorrow 9:00 AM',
      experience: 12,
      price: 180,
    },
    {
      id: '3',
      name: 'Dr. Olivia Turner, M.D.',
      specialty: 'Dermato-Endocrinology',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 5.0,
      consultations: 60,
      isFavorite: true,
      location: 'City Health Plaza',
      nextAvailable: 'Today 4:00 PM',
      experience: 15,
      price: 150,
    },
    {
      id: '4',
      name: 'Dr. Sophia Martinez, Ph.D.',
      specialty: 'Cosmetic Bioengineering',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 5.0,
      consultations: 150,
      isFavorite: false,
      location: 'Medical Tower',
      nextAvailable: 'Today 1:00 PM',
      experience: 10,
      price: 200,
    },
    {
      id: '5',
      name: 'Dr. James Wilson, M.D.',
      specialty: 'General Dermatology',
      avatar: 'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.3,
      consultations: 75,
      isFavorite: false,
      location: 'Westside Medical',
      nextAvailable: 'Tomorrow 11:00 AM',
      experience: 6,
      price: 100,
    },
    {
      id: '6',
      name: 'Dr. Emma Thompson, Ph.D.',
      specialty: 'Pediatric Dermatology',
      avatar: 'https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      rating: 4.9,
      consultations: 120,
      isFavorite: true,
      location: 'Children\'s Hospital',
      nextAvailable: 'Today 3:30 PM',
      experience: 14,
      price: 160,
    },
  ];

  // Sorting and filtering logic
  const sortedAndFilteredDoctors = useMemo(() => {
    let filtered = enhancedDoctors;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'A-Z':
          return a.name.localeCompare(b.name);
        
        case 'rating':
          return b.rating - a.rating; // Highest rating first
        
        case 'favorites':
          if (a.isFavorite && !b.isFavorite) return -1;
          if (!a.isFavorite && b.isFavorite) return 1;
          return b.rating - a.rating; // Then by rating
        
        case 'location':
          return a.location.localeCompare(b.location);
        
        case 'time':
          // Sort by availability (Today first, then Tomorrow)
          const aToday = a.nextAvailable.includes('Today');
          const bToday = b.nextAvailable.includes('Today');
          if (aToday && !bToday) return -1;
          if (!aToday && bToday) return 1;
          return a.nextAvailable.localeCompare(b.nextAvailable);
        
        default:
          return 0;
      }
    });

    return sorted;
  }, [sortBy, searchQuery]);

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
  };

  const DoctorCard = ({ doctor }: { doctor: any }) => (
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
      onClick={() => navigate(`/doctors/${doctor.id}`)}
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
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {doctor.specialty}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <MapPin size={14} color="#6B7280" />
                  <Typography variant="caption" color="text.secondary">
                    {doctor.location}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Clock size={14} color="#10B981" />
                  <Typography variant="caption" color="#10B981" fontWeight={500}>
                    {doctor.nextAvailable}
                  </Typography>
                </Box>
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
            
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Button
                variant="contained"
                size="small"
                startIcon={<Info size={16} />}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/doctors/${doctor.id}`);
                }}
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
                  <Typography variant="caption" fontWeight={600} color="#10B981">
                    ${doctor.price}
                  </Typography>
                </Box>
              </Box>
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
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search doctors, specialties, or locations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ 
            mb: 3,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'white',
              borderRadius: 4,
              height: 48,
              '& fieldset': { border: '1px solid rgba(59, 130, 246, 0.2)' },
              '&:hover fieldset': { borderColor: '#3B82F6' },
              '&.Mui-focused fieldset': { borderColor: '#3B82F6' },
            }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={20} color="#6B7280" />
              </InputAdornment>
            ),
          }}
        />

        {/* Sort By Section */}
        <Box mb={3}>
          <Typography variant="body2" color="text.secondary" mb={1.5} fontWeight={500}>
            Sort By
          </Typography>
          <Box display="flex" gap={1} sx={{ overflowX: 'auto', pb: 1 }}>
            {sortOptions.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                onClick={() => handleSortChange(option.value)}
                sx={{
                  backgroundColor: sortBy === option.value ? '#3B82F6' : 'rgba(59, 130, 246, 0.1)',
                  color: sortBy === option.value ? 'white' : '#3B82F6',
                  borderRadius: 3,
                  minWidth: 50,
                  height: 40,
                  fontSize: '1rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: sortBy === option.value ? 'none' : '1px solid rgba(59, 130, 246, 0.2)',
                  '&:hover': {
                    backgroundColor: sortBy === option.value ? '#2563EB' : 'rgba(59, 130, 246, 0.2)',
                    transform: 'scale(1.05)',
                  }
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Results Count */}
        <Box mb={2}>
          <Typography variant="body2" color="text.secondary">
            {sortedAndFilteredDoctors.length} doctor{sortedAndFilteredDoctors.length !== 1 ? 's' : ''} found
            {searchQuery && ` for "${searchQuery}"`}
          </Typography>
        </Box>

        {/* Doctors List */}
        <Box>
          {sortedAndFilteredDoctors.length > 0 ? (
            sortedAndFilteredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))
          ) : (
            <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
              <Search size={48} color="#9CA3AF" />
              <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
                No doctors found
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Try adjusting your search or filters
              </Typography>
              <Button 
                variant="outlined" 
                onClick={() => {
                  setSearchQuery('');
                  setSortBy('A-Z');
                }}
                sx={{ borderRadius: 2 }}
              >
                Clear Filters
              </Button>
            </Card>
          )}
        </Box>
      </Container>
    </Box>
  );
};