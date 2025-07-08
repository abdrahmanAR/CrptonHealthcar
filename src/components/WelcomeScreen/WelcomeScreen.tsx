import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';

export const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        textAlign="center"
      >
        <Box display="flex" alignItems="center" mb={4}>
          <Activity size={80} color="#3B82F6" />
          <Typography variant="h2" sx={{ ml: 2, fontWeight: 700, color: '#3B82F6' }}>
            Crpton
          </Typography>
        </Box>
        
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
          Welcome to Healthcare
        </Typography>
        
        <Typography variant="body1" sx={{ mb: 6, color: 'text.secondary', lineHeight: 1.6 }}>
          Connect with qualified doctors, book appointments, and manage your health 
          records all in one secure platform.
        </Typography>
        
        <Box display="flex" flexDirection="column" gap={2} width="100%">
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/login')}
            sx={{
              py: 1.5,
              fontSize: '1.1rem',
              borderRadius: 2,
            }}
          >
            Sign In
          </Button>
          
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/register')}
            sx={{
              py: 1.5,
              fontSize: '1.1rem',
              borderRadius: 2,
            }}
          >
            Create Account
          </Button>
        </Box>
        
        <Box mt={4}>
          <Typography variant="body2" color="text.secondary">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};