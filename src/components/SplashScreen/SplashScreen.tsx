import React, { useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Activity } from 'lucide-react';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigate('/home');
      } else {
        navigate('/welcome');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, navigate]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      sx={{
        background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
        color: 'white',
      }}
    >
      <Box display="flex" alignItems="center" mb={4}>
        <Activity size={60} color="white" />
        <Typography variant="h2" sx={{ ml: 2, fontWeight: 700 }}>
          Crpton
        </Typography>
      </Box>
      
      <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
        Your Health, Our Priority
      </Typography>
      
      <CircularProgress color="inherit" size={40} />
    </Box>
  );
};