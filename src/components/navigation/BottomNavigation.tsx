import React from 'react';
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  Calendar, 
  Search, 
  MessageSquare, 
  User 
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    { label: 'Home', icon: Home, path: '/home' },
    { label: 'Appointments', icon: Calendar, path: '/appointments' },
    { label: 'Doctors', icon: Search, path: '/doctors' },
    { label: 'Messages', icon: MessageSquare, path: '/chat' },
    { label: 'Profile', icon: User, path: '/profile' },
  ];

  const currentPath = location.pathname;

  return (
    <Paper 
      sx={{ 
        position: 'fixed', 
        bottom: 0, 
        left: 0, 
        right: 0,
        zIndex: 1000,
        borderTop: '1px solid',
        borderColor: 'divider',
      }} 
      elevation={3}
    >
      <BottomNavigation
        value={currentPath}
        onChange={(event, newValue) => {
          navigate(newValue);
        }}
        showLabels
      >
        {navigationItems.map((item) => (
          <BottomNavigationAction
            key={item.path}
            label={item.label}
            value={item.path}
            icon={<item.icon size={24} />}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
};