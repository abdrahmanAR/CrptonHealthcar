import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { BottomNav } from '../navigation/BottomNavigation';

export const MainLayout: React.FC = () => {
  return (
    <Box sx={{ pb: 8 }}>
      <Outlet />
      <BottomNav />
    </Box>
  );
};