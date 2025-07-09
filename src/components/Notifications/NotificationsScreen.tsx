import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Avatar,
  IconButton,
  AppBar,
  Toolbar,
  Chip,
  Button,
  Badge,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Calendar,
  FileText,
  Clock,
  Bell,
  CheckCircle,
  AlertCircle,
  Info,
  Settings,
  MoreVertical,
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'appointment' | 'change' | 'medical' | 'reminder';
  title: string;
  description: string;
  time: string;
  date: string;
  isRead: boolean;
  priority: 'high' | 'medium' | 'low';
  icon: React.ReactNode;
  color: string;
}

export const NotificationsScreen: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('Today');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'appointment',
      title: 'Scheduled Appointment',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      time: '2 M',
      date: 'Today',
      isRead: false,
      priority: 'high',
      icon: <Calendar size={24} color="white" />,
      color: '#3B82F6',
    },
    {
      id: '2',
      type: 'change',
      title: 'Scheduled Change',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      time: '2 H',
      date: 'Today',
      isRead: false,
      priority: 'medium',
      icon: <Calendar size={24} color="white" />,
      color: '#3B82F6',
    },
    {
      id: '3',
      type: 'medical',
      title: 'Medical Notes',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      time: '3 H',
      date: 'Today',
      isRead: true,
      priority: 'low',
      icon: <FileText size={24} color="white" />,
      color: '#6B7280',
    },
    {
      id: '4',
      type: 'appointment',
      title: 'Scheduled Appointment',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      time: '1 D',
      date: 'Yesterday',
      isRead: true,
      priority: 'medium',
      icon: <Calendar size={24} color="white" />,
      color: '#3B82F6',
    },
    {
      id: '5',
      type: 'medical',
      title: 'Medical History Update',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      time: '5 D',
      date: '15 April',
      isRead: true,
      priority: 'low',
      icon: <FileText size={24} color="white" />,
      color: '#6B7280',
    },
  ]);

  const tabs = ['Today', 'Yesterday', '15 April'];
  
  const getFilteredNotifications = () => {
    return notifications.filter(notification => notification.date === selectedTab);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  const NotificationCard = ({ notification }: { notification: Notification }) => (
    <Card 
      sx={{ 
        mb: 2,
        borderRadius: 4,
        backgroundColor: notification.isRead ? 'white' : 'rgba(59, 130, 246, 0.04)',
        border: notification.isRead ? '1px solid rgba(0, 0, 0, 0.08)' : '1px solid rgba(59, 130, 246, 0.15)',
        boxShadow: notification.isRead ? '0 2px 8px rgba(0, 0, 0, 0.06)' : '0 4px 12px rgba(59, 130, 246, 0.1)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': { 
          transform: 'translateY(-1px)',
          boxShadow: notification.isRead ? '0 4px 16px rgba(0, 0, 0, 0.1)' : '0 6px 20px rgba(59, 130, 246, 0.15)',
        }
      }}
      onClick={() => markAsRead(notification.id)}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" gap={2}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 3,
              backgroundColor: notification.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {notification.icon}
          </Box>
          
          <Box flex={1}>
            <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
              <Typography 
                variant="h6" 
                fontWeight={600} 
                sx={{ 
                  fontSize: '1rem',
                  color: notification.isRead ? '#374151' : '#1F2937',
                }}
              >
                {notification.title}
              </Typography>
              
              <Box display="flex" alignItems="center" gap={1}>
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{ fontSize: '0.75rem', fontWeight: 500 }}
                >
                  {notification.time}
                </Typography>
                {!notification.isRead && (
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: '#3B82F6',
                    }}
                  />
                )}
              </Box>
            </Box>
            
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ 
                fontSize: '0.875rem',
                lineHeight: 1.5,
                opacity: notification.isRead ? 0.8 : 1,
              }}
            >
              {notification.description}
            </Typography>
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
            Notification
          </Typography>
          
          <Box display="flex" alignItems="center" gap={1}>
            <Chip
              label="News"
              size="small"
              sx={{
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                color: '#3B82F6',
                fontSize: '0.75rem',
                height: 28,
                '& .MuiChip-label': { px: 1.5 }
              }}
            />
            <Badge badgeContent={unreadCount} color="error">
              <Bell size={20} color="#3B82F6" />
            </Badge>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Tab Navigation */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" gap={1}>
            {tabs.map((tab) => (
              <Chip
                key={tab}
                label={tab}
                onClick={() => setSelectedTab(tab)}
                sx={{
                  backgroundColor: selectedTab === tab ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.08)',
                  color: selectedTab === tab ? '#3B82F6' : '#6B7280',
                  borderRadius: 6,
                  px: 2,
                  py: 1,
                  fontSize: '0.875rem',
                  fontWeight: selectedTab === tab ? 600 : 500,
                  cursor: 'pointer',
                  border: selectedTab === tab ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
                  '&:hover': {
                    backgroundColor: selectedTab === tab ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.12)',
                  }
                }}
              />
            ))}
          </Box>
          
          {unreadCount > 0 && (
            <Button
              variant="text"
              size="small"
              onClick={markAllAsRead}
              sx={{
                color: '#3B82F6',
                fontSize: '0.875rem',
                fontWeight: 500,
                textTransform: 'none',
                '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
              }}
            >
              Mark all
            </Button>
          )}
        </Box>

        {/* Notifications List */}
        <Box>
          {getFilteredNotifications().length > 0 ? (
            getFilteredNotifications().map((notification) => (
              <NotificationCard key={notification.id} notification={notification} />
            ))
          ) : (
            <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4 }}>
              <Bell size={48} color="#9CA3AF" />
              <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
                No notifications for {selectedTab}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You're all caught up! Check back later for updates.
              </Typography>
            </Card>
          )}
        </Box>

        {/* Summary Stats */}
        {selectedTab === 'Today' && (
          <Box mt={4}>
            <Card sx={{ borderRadius: 4, backgroundColor: 'rgba(59, 130, 246, 0.04)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} color="#3B82F6" mb={2}>
                  Today's Summary
                </Typography>
                
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Box textAlign="center">
                    <Typography variant="h4" fontWeight={700} color="#3B82F6">
                      {notifications.filter(n => n.date === 'Today').length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Total
                    </Typography>
                  </Box>
                  
                  <Box textAlign="center">
                    <Typography variant="h4" fontWeight={700} color="#EF4444">
                      {notifications.filter(n => n.date === 'Today' && !n.isRead).length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Unread
                    </Typography>
                  </Box>
                  
                  <Box textAlign="center">
                    <Typography variant="h4" fontWeight={700} color="#10B981">
                      {notifications.filter(n => n.date === 'Today' && n.priority === 'high').length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Priority
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}
      </Container>
    </Box>
  );
};