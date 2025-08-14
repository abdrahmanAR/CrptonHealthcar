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
  Chip,
  Rating,
  Alert,
  Snackbar,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDoctorStore } from '../../store/doctorStore';
import { useAuthStore } from '../../store/authStore';
import { 
  ArrowLeft,
  Heart,
  MessageCircle,
  Calendar,
  MapPin,
  Clock,
  Star,
  Search,
} from 'lucide-react';

export const FavoritesScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    favorites, 
    isLoading, 
    error, 
    fetchUserFavorites, 
    removeFromFavorites 
  } = useDoctorStore();
  
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // تحميل المفضلة عند فتح الصفحة
  useEffect(() => {
    // TODO: Remove //console.log statements in production
    //console.log('FavoritesScreen: isAuthenticated =', isAuthenticated);
    //console.log('FavoritesScreen: user =', user);
    //console.log('FavoritesScreen: user?.id =', user?.id);
    
    // التحقق من وجود التوكن
    const token = localStorage.getItem('token');
    //console.log('FavoritesScreen: token exists =', !!token);
    
    if (isAuthenticated && user?.id && token) {
      //console.log('FavoritesScreen: Calling fetchUserFavorites with user.id =', user.id);
      fetchUserFavorites(user.id);
    } else {
      //console.log('FavoritesScreen: Not authenticated, no user ID, or no token');
      // إذا لم يكن المستخدم مسجل دخول، اعرض رسالة مناسبة
      if (!isAuthenticated) {
        setSnackbar({
          open: true,
          message: 'يرجى تسجيل الدخول لعرض المفضلة',
          severity: 'error'
        });
      } else if (!user?.id) {
        setSnackbar({
          open: true,
          message: 'خطأ في بيانات المستخدم، يرجى إعادة تسجيل الدخول',
          severity: 'error'
        });
      } else if (!token) {
        setSnackbar({
          open: true,
          message: 'خطأ في التوكن، يرجى إعادة تسجيل الدخول',
          severity: 'error'
        });
      }
    }
  }, [isAuthenticated, user, fetchUserFavorites]);

  const DoctorCard = ({ doctor }: { doctor: any }) => {
    const handleRemoveFavorite = async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        if (user?.id && localStorage.getItem('token')) {
          await removeFromFavorites(doctor.id, user.id);
          setSnackbar({
            open: true,
            message: 'تم إزالة الطبيب من المفضلة بنجاح',
            severity: 'success'
          });
        } else {
          setSnackbar({
            open: true,
            message: 'خطأ في بيانات المستخدم، يرجى إعادة تسجيل الدخول',
            severity: 'error'
          });
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'حدث خطأ أثناء إزالة الطبيب من المفضلة',
          severity: 'error'
        });
      }
    };

    return (
      <Card 
        sx={{ 
          mb: 2,
          borderRadius: 4,
          backgroundColor: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.15)',
          boxShadow: '0 2px 12px rgba(239, 68, 68, 0.1)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          '&:hover': { 
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 20px rgba(239, 68, 68, 0.15)',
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
                  <Typography variant="h6" fontWeight={600} color="#EF4444" mb={0.5}>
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
                      Available Today
                    </Typography>
                  </Box>
                </Box>
                
                <IconButton 
                  size="small"
                  onClick={handleRemoveFavorite}
                  sx={{ 
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.2)' }
                  }}
                >
                  <Heart 
                    size={16} 
                    color="#EF4444"
                    fill="#EF4444"
                  />
                </IconButton>
              </Box>
              
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={2}>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Star size={14} color="#FACC15" fill="#FACC15" />
                    <Typography variant="caption" fontWeight={500}>
                      {doctor.rating}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <MessageCircle size={14} color="#6B7280" />
                    <Typography variant="caption" fontWeight={500}>
                      {doctor.reviewCount}
                    </Typography>
                  </Box>
                </Box>
                
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Calendar size={16} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/doctors/${doctor.id}`);
                  }}
                  sx={{
                    backgroundColor: '#EF4444',
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500,
                    px: 2,
                    '&:hover': { backgroundColor: '#DC2626' }
                  }}
                >
                  Book Now
                </Button>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #FEF2F2 0%, #FEF7F7 50%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 10,
    }}>
      {/* Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'transparent',
          color: '#EF4444',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
          <IconButton 
            onClick={() => navigate('/home')}
            sx={{ color: '#EF4444' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#EF4444">
            My Favorites
          </Typography>
          
          <IconButton sx={{ color: '#EF4444' }}>
            <Search size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Stats */}
        <Box mb={3} textAlign="center">
          <Typography variant="h4" fontWeight={700} color="#EF4444" mb={1}>
            {favorites.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Favorite Doctors
          </Typography>
        </Box>

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Not Authenticated State */}
        {!isAuthenticated && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
            <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
              يرجى تسجيل الدخول
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              يجب تسجيل الدخول لعرض المفضلة
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => navigate('/login')}
              sx={{ 
                borderRadius: 2,
                backgroundColor: '#EF4444',
                '&:hover': { backgroundColor: '#DC2626' }
              }}
            >
              تسجيل الدخول
            </Button>
          </Card>
        )}

        {/* No User ID State */}
        {isAuthenticated && !user?.id && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
            <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
              خطأ في بيانات المستخدم
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              يرجى إعادة تسجيل الدخول
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => navigate('/login')}
              sx={{ 
                borderRadius: 2,
                backgroundColor: '#EF4444',
                '&:hover': { backgroundColor: '#DC2626' }
              }}
            >
              إعادة تسجيل الدخول
            </Button>
          </Card>
        )}

        {/* No Token State */}
        {isAuthenticated && user?.id && !localStorage.getItem('token') && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
            <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
              خطأ في التوكن
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              يرجى إعادة تسجيل الدخول
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => navigate('/login')}
              sx={{ 
                borderRadius: 2,
                backgroundColor: '#EF4444',
                '&:hover': { backgroundColor: '#DC2626' }
              }}
            >
              إعادة تسجيل الدخول
            </Button>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <Box textAlign="center" py={4}>
            <Typography>جاري التحميل...</Typography>
          </Box>
        )}

        {/* Doctors List */}
        <Box>
          {!isLoading && isAuthenticated && user?.id && localStorage.getItem('token') && favorites.length > 0 ? (
            favorites.map((doctor: any) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))
          ) : !isLoading && isAuthenticated && user?.id && localStorage.getItem('token') && (
            <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
              <Heart size={48} color="#9CA3AF" />
              <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
                No Favorite Doctors
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Add doctors to your favorites to see them here
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => navigate('/doctors')}
                sx={{ 
                  borderRadius: 2,
                  backgroundColor: '#EF4444',
                  '&:hover': { backgroundColor: '#DC2626' }
                }}
              >
                Find Doctors
              </Button>
            </Card>
          )}
        </Box>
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