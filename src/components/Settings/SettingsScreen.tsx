import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  IconButton,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Switch,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Bell,
  Moon,
  Globe,
  Volume2,
  Vibrate,
  Shield,
  Download,
  Trash2,
  RefreshCw,
  Smartphone,
  Wifi,
  Battery,
} from 'lucide-react';

export const SettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [language, setLanguage] = useState('English');
  const [soundVolume, setSoundVolume] = useState(70);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const settingsGroups = [
    {
      title: 'Notifications',
      items: [
        {
          icon: <Bell size={20} color="#3B82F6" />,
          title: 'Push Notifications',
          subtitle: 'Receive appointment reminders',
          action: () => setNotifications(!notifications),
          showSwitch: true,
          switchValue: notifications,
        },
        {
          icon: <Volume2 size={20} color="#3B82F6" />,
          title: 'Sound',
          subtitle: 'Notification sounds',
          action: () => setSoundEnabled(!soundEnabled),
          showSwitch: true,
          switchValue: soundEnabled,
        },
        {
          icon: <Vibrate size={20} color="#3B82F6" />,
          title: 'Vibration',
          subtitle: 'Vibrate on notifications',
          action: () => setVibrationEnabled(!vibrationEnabled),
          showSwitch: true,
          switchValue: vibrationEnabled,
        },
      ],
    },
    {
      title: 'Appearance',
      items: [
        {
          icon: <Moon size={20} color="#3B82F6" />,
          title: 'Dark Mode',
          subtitle: 'Toggle dark theme',
          action: () => setDarkMode(!darkMode),
          showSwitch: true,
          switchValue: darkMode,
        },
        {
          icon: <Globe size={20} color="#3B82F6" />,
          title: 'Language',
          subtitle: language,
          action: () => {},
          showChevron: true,
        },
      ],
    },
    {
      title: 'Data & Storage',
      items: [
        {
          icon: <RefreshCw size={20} color="#3B82F6" />,
          title: 'Auto Sync',
          subtitle: 'Sync data automatically',
          action: () => setAutoSync(!autoSync),
          showSwitch: true,
          switchValue: autoSync,
        },
        {
          icon: <Wifi size={20} color="#3B82F6" />,
          title: 'WiFi Only',
          subtitle: 'Sync only on WiFi',
          action: () => setWifiOnly(!wifiOnly),
          showSwitch: true,
          switchValue: wifiOnly,
        },
        {
          icon: <Download size={20} color="#3B82F6" />,
          title: 'Download Data',
          subtitle: 'Export your medical data',
          action: () => {},
          showChevron: true,
        },
        {
          icon: <Trash2 size={20} color="#EF4444" />,
          title: 'Clear Cache',
          subtitle: 'Free up storage space',
          action: () => setShowClearDialog(true),
          showChevron: true,
        },
      ],
    },
    {
      title: 'Security',
      items: [
        {
          icon: <Shield size={20} color="#10B981" />,
          title: 'Two-Factor Authentication',
          subtitle: 'Add extra security',
          action: () => {},
          showChevron: true,
        },
        {
          icon: <Smartphone size={20} color="#10B981" />,
          title: 'Biometric Login',
          subtitle: 'Use fingerprint or face ID',
          action: () => {},
          showSwitch: true,
          switchValue: true,
        },
      ],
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
            onClick={() => navigate('/profile')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Settings
          </Typography>
          
          <Box width={48} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <Box key={groupIndex} mb={3}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1, color: '#374151' }}>
              {group.title}
            </Typography>
            
            <Card sx={{ borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
              <List sx={{ p: 0 }}>
                {group.items.map((item, index) => (
                  <React.Fragment key={index}>
                    <ListItem 
                      button={!item.showSwitch}
                      onClick={!item.showSwitch ? item.action : undefined}
                      sx={{ 
                        py: 2,
                        '&:hover': { 
                          backgroundColor: item.showSwitch ? 'transparent' : 'rgba(59, 130, 246, 0.05)' 
                        }
                      }}
                    >
                      <ListItemIcon>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 3,
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {item.icon}
                        </Box>
                      </ListItemIcon>
                      
                      <ListItemText 
                        primary={item.title}
                        secondary={item.subtitle}
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                      
                      {item.showSwitch && (
                        <Switch
                          checked={item.switchValue}
                          onChange={item.action}
                          color="primary"
                        />
                      )}
                      
                      {item.showChevron && (
                        <IconButton size="small">
                          <ArrowLeft size={16} style={{ transform: 'rotate(180deg)' }} />
                        </IconButton>
                      )}
                    </ListItem>
                    {index < group.items.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Card>
          </Box>
        ))}

        {/* Sound Volume Control */}
        {soundEnabled && (
          <Card sx={{ mb: 3, borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Sound Volume
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Volume2 size={20} color="#6B7280" />
                <Slider
                  value={soundVolume}
                  onChange={(e, value) => setSoundVolume(value as number)}
                  valueLabelDisplay="auto"
                  sx={{ flex: 1 }}
                />
                <Typography variant="body2" color="text.secondary" minWidth={40}>
                  {soundVolume}%
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* App Info */}
        <Card sx={{ borderRadius: 4, backgroundColor: 'rgba(107, 114, 128, 0.08)', border: '1px solid rgba(107, 114, 128, 0.2)' }}>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" fontWeight={600} color="#374151" mb={1}>
              Crpton Healthcare
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={1}>
              Version 1.0.0
            </Typography>
            <Typography variant="caption" color="text.secondary">
              © 2024 Crpton. All rights reserved.
            </Typography>
          </CardContent>
        </Card>

        {/* Clear Cache Dialog */}
        <Dialog 
          open={showClearDialog} 
          onClose={() => setShowClearDialog(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Clear Cache
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography>
              This will clear temporary files and free up storage space. Your personal data will not be affected.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowClearDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setShowClearDialog(false);
                // Handle clear cache logic
              }}
            >
              Clear Cache
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};