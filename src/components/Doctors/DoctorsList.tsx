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
    { label: 'أ-ي', value: 'A-Z', icon: '🔤' },
    { label: '★', value: 'rating', icon: '⭐' },
    { label: 'المفضلة', value: 'favorites', icon: '❤️' },
    { label: 'الذكور', value: 'male', icon: '👨' },
    { label: 'الإناث', value: 'female', icon: '👩' },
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

  const DoctorCard = ({ doctor }: { doctor: any }) => {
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
          <Box display="flex" gap={2} alignItems="flex-start">
            <Avatar
              src={doctor.avatar}
              sx={{
                width: 80,
                height: 80,
                border: '3px solid white',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                flexShrink: 0 // منع تقلص الصورة
              }}
            />

            <Box flex={1} minWidth={0} display="flex" flexDirection="column" justifyContent="space-between">
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box flex={1} minWidth={0} mr={1}> {/* إضافة flex={1} و minWidth={0} و mr={1} */}
                  <Typography 
                    variant="h6" 
                    fontWeight={600} 
                    color="#3B82F6" 
                    mb={0.5}
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '100%'
                    }}
                  >
                    {doctor.name}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    mb={1}
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '100%'
                    }}
                  >
                    {doctor.specialty}
                  </Typography>

                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <MapPin size={14} color="#6B7280" />
                    <Typography 
                      variant="caption" 
                      color="text.secondary"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%'
                      }}
                    >
                      {doctor.location}
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <Clock size={14} color="#10B981" />
                    <Typography 
                      variant="caption" 
                      color="#10B981" 
                      fontWeight={500}
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%'
                      }}
                    >
                      {doctor.nextAvailable}
                    </Typography>
                  </Box>
                </Box>

                <IconButton
                  size="small"
                  onClick={handleToggleFavorite}
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    '&:hover': { backgroundColor: '#F9FAFB' },
                    flexShrink: 0, // منع تقلص القلب
                    ml: 1 // إضافة هامش يساري
                  }}
                >
                  <Heart
                    size={16}
                    color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                    fill={doctor.isFavorite ? '#EF4444' : 'none'}
                    style={{ transition: 'all 0.2s ease' }}
                  />
                </IconButton>
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                <Box display="flex" gap={1}>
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
                      '&:hover': { backgroundColor: '#2563EB' },
                      flexShrink: 0 // منع تقلص الزر
                    }}
                  >
                    معلومات
                  </Button>

                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<MessageCircle size={16} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (user?.id) {
                        console.log('User ID (full):', user.id);
                        console.log('Doctor ID (full):', doctor.id);
                        console.log('User ID length:', user.id.length);
                        console.log('Doctor ID length:', doctor.id.length);
                        console.log('User ID parts:', user.id.split('-'));
                        console.log('Doctor ID parts:', doctor.id.split('-'));
                        const chatId = `${user.id}-${doctor.id}`;
                        console.log('Chat ID (full):', chatId);
                        console.log('Chat ID length:', chatId.length);
                        console.log('Chat ID parts:', chatId.split('-'));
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
                      fontWeight: 500,
                      px: 2,
                      '&:hover': { 
                        borderColor: '#059669',
                        backgroundColor: 'rgba(16, 185, 129, 0.08)'
                      },
                      flexShrink: 0
                    }}
                  >
                    محادثة
                  </Button>
                </Box>

                <Box display="flex" alignItems="center" gap={1} flexShrink={0}>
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
                      minWidth: 'fit-content'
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
                      minWidth: 'fit-content'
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
                      minWidth: 'fit-content'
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
            onClick={() => navigate('/home')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>

          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            الأطباء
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
          placeholder="البحث عن اسم الطبيب"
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
            ترتيب حسب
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

        {/* Location Filter Section */}
        <Box mb={3}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            onClick={() => setShowLocationFilter(!showLocationFilter)}
            sx={{
              cursor: 'pointer',
              p: 1.5,
              borderRadius: 2,
              backgroundColor: hasLocationFilters ? 'rgba(59, 130, 246, 0.1)' : 'rgba(0, 0, 0, 0.02)',
              border: hasLocationFilters ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: hasLocationFilters ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.05)',
              }
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <MapPin size={20} color={hasLocationFilters ? '#3B82F6' : '#6B7280'} />
              <Typography variant="body2" fontWeight={500} color={hasLocationFilters ? '#3B82F6' : 'text.secondary'}>
                فلتر الموقع
              </Typography>
              {hasLocationFilters && (
                <Chip
                  label={`${selectedCountry}${selectedCity ? `, ${selectedCity}` : ''}${selectedVillage ? `, ${selectedVillage}` : ''}`}
                  size="small"
                  sx={{
                    backgroundColor: '#3B82F6',
                    color: 'white',
                    fontSize: '0.7rem',
                    height: 20
                  }}
                />
              )}
            </Box>
            {showLocationFilter ? <ChevronUp size={20} color="#6B7280" /> : <ChevronDown size={20} color="#6B7280" />}
          </Box>

          <Collapse in={showLocationFilter}>
            <Box sx={{ mt: 2, p: 2, backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: 2 }}>
              <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                {/* Country Selection */}
                <FormControl fullWidth size="small">
                  <InputLabel>الدولة</InputLabel>
                  <Select
                    value={selectedCountry}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    label="الدولة"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">جميع الدول</MenuItem>
                    {Object.keys(locationData).map((country) => (
                      <MenuItem key={country} value={country}>{country}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* City Selection */}
                <FormControl fullWidth size="small" disabled={!selectedCountry}>
                  <InputLabel>المدينة</InputLabel>
                  <Select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    label="المدينة"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">جميع المدن</MenuItem>
                    {availableCities.map((city) => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Village Selection */}
                <FormControl fullWidth size="small" disabled={!selectedCity}>
                  <InputLabel>القرية/الحي</InputLabel>
                  <Select
                    value={selectedVillage}
                    onChange={(e) => handleVillageChange(e.target.value)}
                    label="القرية/الحي"
                    sx={{ borderRadius: 2 }}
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
                <Box mt={2} display="flex" justifyContent="center">
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={clearLocationFilters}
                    sx={{
                      borderRadius: 2,
                      borderColor: '#EF4444',
                      color: '#EF4444',
                      '&:hover': {
                        borderColor: '#DC2626',
                        backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      }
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
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <Typography variant="body1" color="text.secondary">
              جاري تحميل الأطباء...
            </Typography>
          </Box>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4, mb: 3 }}>
            <Typography variant="h6" color="error" mt={2} mb={1}>
              خطأ في تحميل الأطباء
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              onClick={() => fetchDoctors()}
              sx={{ borderRadius: 2 }}
            >
              إعادة المحاولة
            </Button>
          </Card>
        )}

        {/* Results Count */}
        {!isLoading && !error && (
          <Box mb={2}>
            <Typography variant="body2" color="text.secondary">
              تم العثور على {sortedAndFilteredDoctors.length} طبيب{sortedAndFilteredDoctors.length !== 1 ? 'اً' : ''}
              {searchQuery && ` لـ "${searchQuery}"`}
            </Typography>
          </Box>
        )}

        {/* Doctors List */}
        {!isLoading && !error && (
          <Box>
            {sortedAndFilteredDoctors.length > 0 ? (
              sortedAndFilteredDoctors.map((doctor) => (
                <DoctorCard key={`${doctor.id}-${forceUpdate}`} doctor={doctor} />
              ))
            ) : (
              <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
                <Search size={48} color="#9CA3AF" />
                <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
                  لم يتم العثور على أطباء
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  حاول تعديل البحث أو الفلاتر
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchQuery('');
                    setSortBy('A-Z');
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  مسح الفلاتر
                </Button>
              </Card>
            )}
          </Box>
        )}
      </Container>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};