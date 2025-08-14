import React, { useState, useMemo, useEffect } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  Divider,
  Snackbar,
  Alert,
  Skeleton,
  Fade,
  Zoom,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDoctorStore } from '../../store/doctorStore';
import { useAuthStore } from '../../store/authStore';
import { apiService } from '../../services/api';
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
  ChevronDown,
  ChevronUp,
  Filter,
  X,
  Users,
  Award,
  DollarSign,
} from 'lucide-react';

export const DoctorsList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    doctors,
    isLoading,
    error,
    fetchDoctors,
    fetchDoctorsByLocation,
    setLocationFilters: setStoreLocationFilters,
    clearLocationFilters: clearStoreLocationFilters,
    addToFavorites,
    removeFromFavorites,
    checkIsFavorite
  } = useDoctorStore();

  const [sortBy, setSortBy] = useState('A-Z');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocationFilter, setShowLocationFilter] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // إضافة state لتحديث المكون
  const [forceUpdate, setForceUpdate] = useState(0);

  const sortOptions = [
    { label: 'أ-ي', value: 'A-Z', icon: '🔤', color: '#3B82F6' },
    { label: 'التقييم', value: 'rating', icon: '⭐', color: '#F59E0B' },
    { label: 'المفضلة', value: 'favorites', icon: '❤️', color: '#EF4444' },
    { label: 'الذكور', value: 'male', icon: '👨', color: '#8B5CF6' },
    { label: 'الإناث', value: 'female', icon: '👩', color: '#EC4899' },
  ];

  // Location data structure
  const locationData = {
    'Palestine': {
      'Jerusalem': ['Old City', 'East Jerusalem', 'West Jerusalem', 'Mount Scopus'],
      'Ramallah': ['Al-Bireh', 'Beituniya', 'Ein Qiniya', 'Jifna'],
      'Bethlehem': ['Beit Jala', 'Beit Sahour', 'Al-Khader', 'Artas'],
      'Hebron': ['Al-Khalil', 'Beit Ummar', 'Halhul', 'Yatta'],
    },
    'Iraq': {
      'Baghdad': ['Karkh', 'Rusafa', 'Adhamiyah', 'Kadhimiyah'],
      'Basra': ['Ashar', 'Al-Maqil', 'Al-Zubayr', 'Abu Al-Khasib'],
      'Mosul': ['Al-Mansour', 'Al-Rashidiyah', 'Al-Sumood', 'Al-Zahraa'],
      'Erbil': ['Ankawa', 'Salahaddin', 'Ainkawa', 'Christian Quarter'],
    },
    'Jordan': {
      'Amman': ['Abdali', 'Sweifieh', 'Dabouq', 'Khalda'],
      'Zarqa': ['Al-Hashemi', 'Al-Rusaifa', 'Al-Azraq', 'Al-Mafraq'],
      'Irbid': ['Al-Husn', 'Al-Koura', 'Bani Kinanah', 'Al-Mazar'],
      'Aqaba': ['Al-Aqaba', 'Wadi Araba', 'Al-Rashidiyah', 'Al-Sheikh Hussein'],
    },
    'Dubai': {
      'Downtown': ['Burj Khalifa', 'Dubai Mall', 'Business Bay', 'Financial Centre'],
      'Marina': ['JBR', 'Palm Jumeirah', 'Dubai Marina', 'JLT'],
      'Deira': ['Al-Rigga', 'Al-Muteena', 'Al-Barsha', 'Al-Satwa'],
      'Sheikh Zayed Road': ['Al-Quoz', 'Al-Barsha', 'Al-Safa', 'Al-Wasl'],
    },
    'Israel': {
      'Tel Aviv': ['Central Tel Aviv', 'Jaffa', 'Neve Tzedek', 'Florentin'],
      'Haifa': ['Mount Carmel', 'Hadar', 'Wadi Nisnas', 'German Colony'],
      'Jerusalem': ['West Jerusalem', 'Rehavia', 'Talpiot', 'German Colony'],
      'Beer Sheva': ['Old City', 'Neighborhood Gimel', 'Neighborhood Dalet', 'Neighborhood Heh'],
    },
  };

  // Transform doctors data to match the expected format
  const enhancedDoctors = doctors.map(doctor => ({
    ...doctor,
    consultations: doctor.reviewCount || 0,
    nextAvailable: 'Today 2:00 PM', // Default availability
    experience: doctor.experience || '5 years',
    price: doctor.price || 150,
    country: doctor.country || 'Unknown',
    city: doctor.city || 'Unknown',
    village: doctor.village || 'Unknown',
  }));

  // Get available cities for selected country
  const availableCities = selectedCountry ? Object.keys(locationData[selectedCountry as keyof typeof locationData] || {}) : [];

  // Get available villages for selected city
  const availableVillages = selectedCity && selectedCountry
    ? (locationData[selectedCountry as keyof typeof locationData] as any)?.[selectedCity] || []
    : [];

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

    // Apply location filters
    if (selectedCountry) {
      filtered = filtered.filter(doctor => doctor.country === selectedCountry);
    }
    if (selectedCity) {
      filtered = filtered.filter(doctor => doctor.city === selectedCity);
    }
    if (selectedVillage) {
      filtered = filtered.filter(doctor => doctor.village === selectedVillage);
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

        case 'male':
          // Sort by gender (male first)
          const aIsMale = a.gender === 'male' || a.gender === 'ذكر';
          const bIsMale = b.gender === 'male' || b.gender === 'ذكر';
          if (aIsMale && !bIsMale) return -1;
          if (!aIsMale && bIsMale) return 1;
          return a.name.localeCompare(b.name);

        case 'female':
          // Sort by gender (female first)
          const aIsFemale = a.gender === 'female' || a.gender === 'أنثى';
          const bIsFemale = b.gender === 'female' || b.gender === 'أنثى';
          if (aIsFemale && !bIsFemale) return -1;
          if (!aIsFemale && bIsFemale) return 1;
          return a.name.localeCompare(b.name);

        default:
          return 0;
      }
    });

    return sorted;
  }, [sortBy, searchQuery, selectedCountry, selectedCity, selectedVillage]);

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
  };

  const handleCountryChange = (country: string) => {
    setSelectedCountry(country);
    setSelectedCity('');
    setSelectedVillage('');
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedVillage('');
  };

  const handleVillageChange = (village: string) => {
    setSelectedVillage(village);
  };

  const clearLocationFilters = () => {
    setSelectedCountry('');
    setSelectedCity('');
    setSelectedVillage('');
    clearStoreLocationFilters();
  };

  // Update store location filters when local filters change
  useEffect(() => {
    setStoreLocationFilters(selectedCountry, selectedCity, selectedVillage);
  }, [selectedCountry, selectedCity, selectedVillage, setStoreLocationFilters]);

  // تحميل الأطباء عند فتح الصفحة
  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // تحديث حالة المفضلة عند تسجيل الدخول
  useEffect(() => {
    if (user?.id && localStorage.getItem('token')) {
      // تحديث حالة المفضلة للأطباء المحملين
      const updateFavorites = async () => {
        try {
          const favoritesData = await apiService.getUserFavorites(user.id);
          const favoriteDoctorIds = new Set(favoritesData.map((favorite: any) => favorite.doctor.id));

          console.log('Updating favorite status for doctors:', favoriteDoctorIds);
        } catch (error) {
          console.error('Error updating favorite status:', error);
        }
      };

      updateFavorites();
    }
  }, [user?.id]);

  // مراقبة تغييرات الأطباء وتحديث المكون
  useEffect(() => {
    console.log('Doctors updated, forcing re-render');
    setForceUpdate(prev => prev + 1);
  }, [doctors]);

  // إضافة console.log لتتبع حالة الأطباء
  useEffect(() => {
    console.log('Current doctors state:', doctors.map(d => ({ id: d.id, name: d.name, isFavorite: d.isFavorite })));
  }, [doctors, forceUpdate]);

  const hasLocationFilters = selectedCountry || selectedCity || selectedVillage;

  // Loading Skeleton Component
  const DoctorCardSkeleton = () => (
    <Card sx={{ mb: 2, borderRadius: 3, backgroundColor: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" gap={2} alignItems="flex-start">
          <Skeleton variant="circular" width={80} height={80} />
          <Box flex={1}>
            <Skeleton variant="text" width="60%" height={28} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="40%" height={20} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="50%" height={16} sx={{ mb: 2 }} />
            <Box display="flex" gap={1} mb={2}>
              <Skeleton variant="rounded" width={60} height={32} />
              <Skeleton variant="rounded" width={60} height={32} />
            </Box>
            <Box display="flex" gap={1}>
              <Skeleton variant="rounded" width={40} height={24} />
              <Skeleton variant="rounded" width={40} height={24} />
              <Skeleton variant="rounded" width={40} height={24} />
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const DoctorCard = ({ doctor, index }: { doctor: any; index: number }) => {
    const handleToggleFavorite = async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        if (user?.id && localStorage.getItem('token')) {
          // تحديث الحالة المحلية فوراً للحصول على استجابة فورية
          const newIsFavorite = !doctor.isFavorite;

          if (newIsFavorite) {
            await addToFavorites(doctor.id, user.id);
            setSnackbar({ open: true, message: 'تمت إضافة الطبيب إلى المفضلة', severity: 'success' });
          } else {
            await removeFromFavorites(doctor.id, user.id);
            setSnackbar({ open: true, message: 'تمت إزالة الطبيب من المفضلة', severity: 'success' });
          }

          // إجبار تحديث المكون
          setForceUpdate(prev => prev + 1);

          // إضافة تأخير صغير لضمان تحديث الحالة
          setTimeout(() => {
            setForceUpdate(prev => prev + 1);
          }, 100);
        } else {
          console.error('Error toggling favorite: Missing user ID or token');
          setSnackbar({ open: true, message: 'يرجى تسجيل الدخول أولاً', severity: 'error' });
        }
      } catch (error) {
        console.error('Error toggling favorite:', error);
        setSnackbar({ open: true, message: 'حدث خطأ أثناء تغيير المفضلة', severity: 'error' });
      }
    };

    return (
      <Zoom in={true} style={{ transitionDelay: `${index * 100}ms` }}>
        <Card
          sx={{
            mb: 2.5,
            borderRadius: 3,
            backgroundColor: 'white',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.12)',
              borderColor: 'rgba(59, 130, 246, 0.3)',
            }
          }}
          onClick={() => navigate(`/doctors/${doctor.id}`)}
        >
          <CardContent sx={{ p: 3, overflow: 'hidden' }}>
            <Box display="flex" gap={2.5} alignItems="flex-start" sx={{ minWidth: 0 }}>
              {/* Avatar Section */}
              <Box position="relative" flexShrink={0}>
                <Avatar
                  src={doctor.avatar}
                  sx={{
                    width: 80,
                    height: 80,
                    border: '3px solid white',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                    flexShrink: 0
                  }}
                />
                {/* Online Status Indicator */}
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    width: 14,
                    height: 14,
                    backgroundColor: '#10B981',
                    borderRadius: '50%',
                    border: '2px solid white',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </Box>

              {/* Content Section */}
              <Box flex={1} minWidth={0} display="flex" flexDirection="column" justifyContent="space-between">
                {/* Header Info */}
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                  <Box flex={1} minWidth={0} mr={1.5}>
                    <Typography 
                      variant="h6" 
                      fontWeight={700} 
                      color="#1F2937" 
                      mb={1}
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontSize: '1.125rem',
                        lineHeight: 1.4
                      }}
                    >
                      {doctor.name}
                    </Typography>
                    
                    <Typography 
                      variant="body2" 
                      color="#6B7280" 
                      mb={1.5}
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        fontSize: '0.875rem'
                      }}
                    >
                      {doctor.specialty}
                    </Typography>

                    {/* Location & Availability */}
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <MapPin size={16} color="#9CA3AF" />
                        <Typography 
                          variant="caption" 
                          color="#6B7280"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500
                          }}
                        >
                          {doctor.location}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1}>
                        <Clock size={16} color="#10B981" />
                        <Typography 
                          variant="caption" 
                          color="#10B981" 
                          fontWeight={600}
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          متاح: {doctor.nextAvailable}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Favorite Button */}
                  <IconButton
                    size="small"
                    onClick={handleToggleFavorite}
                    sx={{
                      backgroundColor: 'white',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                      border: '1px solid rgba(0, 0, 0, 0.06)',
                      '&:hover': { 
                        backgroundColor: '#FEF2F2',
                        transform: 'scale(1.1)'
                      },
                      flexShrink: 0,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Heart
                      size={18}
                      color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                      fill={doctor.isFavorite ? '#EF4444' : 'none'}
                      style={{ transition: 'all 0.2s ease' }}
                    />
                  </IconButton>
                </Box>

                {/* Action Buttons & Stats */}
                <Box display="flex" flexDirection="column" gap={2} mt={2}>
                  {/* Action Buttons */}
                  <Box display="flex" gap={1.2} flexWrap="wrap">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Info size={14} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/doctors/${doctor.id}`);
                      }}
                      sx={{
                        backgroundColor: '#3B82F6',
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        px: 2,
                        py: 0.8,
                        fontSize: '0.75rem',
                        minWidth: 'fit-content',
                        '&:hover': { 
                          backgroundColor: '#2563EB',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      معلومات
                    </Button>

                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<MessageCircle size={14} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (user?.id) {
                          const chatId = `${user.id}-${doctor.id}`;
                          navigate('/chat', { state: { selectedChat: chatId } });
                        } else {
                          setSnackbar({ open: true, message: 'يرجى تسجيل الدخول أولاً', severity: 'error' });
                        }
                      }}
                      sx={{
                        borderColor: '#10B981',
                        color: '#10B981',
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        px: 2,
                        py: 0.8,
                        fontSize: '0.75rem',
                        minWidth: 'fit-content',
                        '&:hover': { 
                          borderColor: '#059669',
                          backgroundColor: 'rgba(16, 185, 129, 0.08)',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      محادثة
                    </Button>

                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Calendar size={14} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/doctors/${doctor.id}/book`);
                      }}
                      sx={{
                        backgroundColor: '#F59E0B',
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        px: 2,
                        py: 0.8,
                        fontSize: '0.75rem',
                        minWidth: 'fit-content',
                        '&:hover': { 
                          backgroundColor: '#D97706',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      حجز موعد
                    </Button>
                  </Box>

                  {/* Stats */}
                  <Box display="flex" gap={1} flexWrap="wrap" justifyContent="flex-start">
                    <Box
                      sx={{
                        backgroundColor: '#FEF3C7',
                        borderRadius: 2,
                        px: 1.2,
                        py: 0.6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        minWidth: 'fit-content',
                        border: '1px solid #FDE68A',
                        flexShrink: 0
                      }}
                    >
                      <Star size={12} color="#F59E0B" fill="#F59E0B" />
                      <Typography variant="caption" fontWeight={700} color="#92400E" fontSize="0.7rem">
                        {doctor.rating}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        backgroundColor: '#E0F2FE',
                        borderRadius: 2,
                        px: 1.2,
                        py: 0.6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        minWidth: 'fit-content',
                        border: '1px solid #B3E5FC',
                        flexShrink: 0
                      }}
                    >
                      <Users size={12} color="#0288D1" />
                      <Typography variant="caption" fontWeight={700} color="#01579B" fontSize="0.7rem">
                        {doctor.consultations}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        backgroundColor: '#E8F5E8',
                        borderRadius: 2,
                        px: 1.2,
                        py: 0.6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        minWidth: 'fit-content',
                        border: '1px solid #C8E6C9',
                        flexShrink: 0
                      }}
                    >
                      <DollarSign size={12} color="#2E7D32" />
                      <Typography variant="caption" fontWeight={700} color="#1B5E20" fontSize="0.7rem">
                        ${doctor.price}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Zoom>
    );
  };

  return (
    <Box sx={{
      background: 'linear-gradient(135deg, #F8FAFF 0%, #F1F5F9 50%, #E2E8F0 100%)',
      minHeight: '100vh',
      pb: 12,
    }}>
      {/* Enhanced Header */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
          color: 'white',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 2, py: 1 }}>
          <IconButton
            onClick={() => navigate('/home')}
            sx={{ 
              color: 'white',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.2)' }
            }}
          >
            <ArrowLeft size={24} />
          </IconButton>

          <Typography variant="h6" fontWeight={700} sx={{ fontSize: '1.25rem' }}>
            الأطباء المتاحون
          </Typography>

          <Box display="flex" gap={1}>
            <IconButton 
              sx={{ 
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.2)' }
              }}
            >
              <Search size={20} />
            </IconButton>
            <IconButton 
              sx={{ 
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.2)' }
              }}
            >
              <Settings size={20} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 3 }}>
        {/* Enhanced Search Bar */}
        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            placeholder="البحث عن اسم الطبيب، التخصص، أو الموقع..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'white',
                borderRadius: 3,
                height: 56,
                fontSize: '1rem',
                '& fieldset': { 
                  border: '2px solid rgba(59, 130, 246, 0.15)',
                  transition: 'all 0.2s ease'
                },
                '&:hover fieldset': { 
                  borderColor: '#3B82F6',
                  borderWidth: '2px'
                },
                '&.Mui-focused fieldset': { 
                  borderColor: '#3B82F6',
                  borderWidth: '2px'
                },
                '& input': {
                  paddingLeft: 3,
                  paddingRight: 3,
                }
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ ml: 1 }}>
                  <Search size={22} color="#6B7280" />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Enhanced Sort Section */}
        <Box mb={4}>
          <Typography variant="body1" color="#374151" mb={2} fontWeight={600} sx={{ fontSize: '1rem' }}>
            ترتيب حسب
          </Typography>
          <Box display="flex" gap={1.5} sx={{ overflowX: 'auto', pb: 1, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
            {sortOptions.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                onClick={() => handleSortChange(option.value)}
                sx={{
                  backgroundColor: sortBy === option.value ? option.color : 'white',
                  color: sortBy === option.value ? 'white' : '#374151',
                  borderRadius: 3,
                  minWidth: 70,
                  height: 44,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: sortBy === option.value ? 'none' : '2px solid rgba(0, 0, 0, 0.08)',
                  boxShadow: sortBy === option.value ? '0 4px 12px rgba(0, 0, 0, 0.15)' : '0 2px 8px rgba(0, 0, 0, 0.06)',
                  '&:hover': {
                    backgroundColor: sortBy === option.value ? option.color : 'rgba(0, 0, 0, 0.02)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
                  }
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Enhanced Location Filter Section */}
        <Box mb={4}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            onClick={() => setShowLocationFilter(!showLocationFilter)}
            sx={{
              cursor: 'pointer',
              p: 2,
              borderRadius: 3,
              backgroundColor: hasLocationFilters ? 'rgba(59, 130, 246, 0.08)' : 'white',
              border: hasLocationFilters ? '2px solid rgba(59, 130, 246, 0.2)' : '2px solid rgba(0, 0, 0, 0.06)',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: hasLocationFilters ? 'rgba(59, 130, 246, 0.12)' : 'rgba(0, 0, 0, 0.02)',
                borderColor: hasLocationFilters ? 'rgba(59, 130, 246, 0.3)' : 'rgba(0, 0, 0, 0.1)',
              }
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box
                sx={{
                  backgroundColor: hasLocationFilters ? '#3B82F6' : '#9CA3AF',
                  borderRadius: 2,
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Filter size={18} color="white" />
              </Box>
              <Typography variant="body1" fontWeight={600} color={hasLocationFilters ? '#3B82F6' : '#374151'}>
                فلتر الموقع
              </Typography>
              {hasLocationFilters && (
                <Chip
                  label={`${selectedCountry}${selectedCity ? `, ${selectedCity}` : ''}${selectedVillage ? `, ${selectedVillage}` : ''}`}
                  size="small"
                  sx={{
                    backgroundColor: '#3B82F6',
                    color: 'white',
                    fontSize: '0.75rem',
                    height: 24,
                    fontWeight: 600
                  }}
                />
              )}
            </Box>
            {showLocationFilter ? <ChevronUp size={20} color="#6B7280" /> : <ChevronDown size={20} color="#6B7280" />}
          </Box>

          <Collapse in={showLocationFilter}>
            <Box sx={{ 
              mt: 2, 
              p: 3, 
              backgroundColor: 'rgba(59, 130, 246, 0.03)', 
              borderRadius: 3,
              border: '1px solid rgba(59, 130, 246, 0.1)'
            }}>
              <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                {/* Country Selection */}
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ color: '#6B7280', fontWeight: 500 }}>الدولة</InputLabel>
                  <Select
                    value={selectedCountry}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    label="الدولة"
                    sx={{ 
                      borderRadius: 2.5,
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.1)'
                      }
                    }}
                  >
                    <MenuItem value="">جميع الدول</MenuItem>
                    {Object.keys(locationData).map((country) => (
                      <MenuItem key={country} value={country}>{country}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* City Selection */}
                <FormControl fullWidth size="small" disabled={!selectedCountry}>
                  <InputLabel sx={{ color: '#6B7280', fontWeight: 500 }}>المدينة</InputLabel>
                  <Select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    label="المدينة"
                    sx={{ 
                      borderRadius: 2.5,
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.1)'
                      }
                    }}
                  >
                    <MenuItem value="">جميع المدن</MenuItem>
                    {availableCities.map((city) => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Village Selection */}
                <FormControl fullWidth size="small" disabled={!selectedCity}>
                  <InputLabel sx={{ color: '#6B7280', fontWeight: 500 }}>القرية/الحي</InputLabel>
                  <Select
                    value={selectedVillage}
                    onChange={(e) => handleVillageChange(e.target.value)}
                    label="القرية/الحي"
                    sx={{ 
                      borderRadius: 2.5,
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.1)'
                      }
                    }}
                  >
                    <MenuItem value="">جميع القرى</MenuItem>
                    {availableVillages.map((village: string) => (
                      <MenuItem key={village} value={village}>{village}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* Clear Filters Button */}
              {hasLocationFilters && (
                <Box mt={3} display="flex" justifyContent="center">
                  <Button
                    variant="outlined"
                    size="medium"
                    onClick={clearLocationFilters}
                    startIcon={<X size={18} />}
                    sx={{
                      borderRadius: 2.5,
                      borderColor: '#EF4444',
                      color: '#EF4444',
                      fontWeight: 600,
                      px: 3,
                      py: 1,
                      '&:hover': {
                        borderColor: '#DC2626',
                        backgroundColor: 'rgba(239, 68, 68, 0.05)',
                        transform: 'translateY(-1px)'
                      },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    مسح فلاتر الموقع
                  </Button>
                </Box>
              )}
            </Box>
          </Collapse>
        </Box>

        {/* Loading State */}
        {isLoading && (
          <Box>
            {[1, 2, 3].map((index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </Box>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Fade in={true}>
            <Card sx={{ 
              textAlign: 'center', 
              py: 8, 
              borderRadius: 3, 
              mb: 3,
              backgroundColor: 'white',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
            }}>
              <Box sx={{ color: '#EF4444', mb: 2 }}>
                <Award size={48} />
              </Box>
              <Typography variant="h6" color="#EF4444" mb={2} fontWeight={600}>
                خطأ في تحميل الأطباء
              </Typography>
              <Typography variant="body2" color="#6B7280" mb={4} sx={{ maxWidth: 300, mx: 'auto' }}>
                {error}
              </Typography>
              <Button
                variant="contained"
                onClick={() => fetchDoctors()}
                sx={{ 
                  borderRadius: 2.5,
                  backgroundColor: '#3B82F6',
                  '&:hover': { backgroundColor: '#2563EB' }
                }}
              >
                إعادة المحاولة
              </Button>
            </Card>
          </Fade>
        )}

        {/* Results Count */}
        {!isLoading && !error && (
          <Box mb={3} display="flex" alignItems="center" gap={1}>
            <Users size={20} color="#6B7280" />
            <Typography variant="body2" color="#6B7280" fontWeight={500}>
              تم العثور على {sortedAndFilteredDoctors.length} طبيب{sortedAndFilteredDoctors.length !== 1 ? 'اً' : ''}
              {searchQuery && ` لـ "${searchQuery}"`}
            </Typography>
          </Box>
        )}

        {/* Doctors List */}
        {!isLoading && !error && (
          <Box>
            {sortedAndFilteredDoctors.length > 0 ? (
              sortedAndFilteredDoctors.map((doctor, index) => (
                <DoctorCard key={`${doctor.id}-${forceUpdate}`} doctor={doctor} index={index} />
              ))
            ) : (
              <Fade in={true}>
                <Card sx={{ 
                  textAlign: 'center', 
                  py: 8, 
                  borderRadius: 3,
                  backgroundColor: 'white',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
                }}>
                  <Box sx={{ color: '#9CA3AF', mb: 3 }}>
                    <Search size={64} />
                  </Box>
                  <Typography variant="h6" color="#374151" mb={2} fontWeight={600}>
                    لم يتم العثور على أطباء
                  </Typography>
                  <Typography variant="body2" color="#6B7280" mb={4} sx={{ maxWidth: 300, mx: 'auto' }}>
                    حاول تعديل البحث أو الفلاتر للحصول على نتائج أفضل
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setSearchQuery('');
                      setSortBy('A-Z');
                      clearLocationFilters();
                    }}
                    startIcon={<X size={18} />}
                    sx={{ 
                      borderRadius: 2.5,
                      backgroundColor: '#3B82F6',
                      '&:hover': { backgroundColor: '#2563EB' }
                    }}
                  >
                    مسح جميع الفلاتر
                  </Button>
                </Card>
              </Fade>
            )}
          </Box>
        )}
      </Container>

      {/* Enhanced Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        TransitionComponent={Fade}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ 
            width: '100%',
            borderRadius: 2.5,
            fontWeight: 600,
            '& .MuiAlert-icon': {
              fontSize: '1.25rem'
            }
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};