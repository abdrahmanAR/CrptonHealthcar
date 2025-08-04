import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  List,
  ListItemIcon,
  ListItemText,
  IconButton,
  AppBar,
  Toolbar,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Divider,
} from '@mui/material';
import ListItem from '@mui/material/ListItem';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  ArrowLeft,
  User,
  Heart,
  CreditCard,
  Shield,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  Edit,
  Bell,
  Moon,
  Globe,
} from 'lucide-react';
import { updateUserProfile } from '../../services/api';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    country: user?.country || '',
    city: user?.city || '',
    phoneNumber: user?.phoneNumber || '',
    avatar: user?.avatar || '',
  });


  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      await updateUserProfile(user.id, editForm);
      localStorage.removeItem('user'); // امسح بيانات المستخدم
      logout(); // استدعاء دالة تسجيل الخروج من الـ store
      setShowEditDialog(false);
      navigate('/welcome'); // أو '/login'
    } catch (error) {
      alert('حدث خطأ أثناء التحديث');
    }
  };
  const menuItems = [
    {
      icon: User,
      title: 'Profile',
      subtitle: 'Edit your personal information',
      action: () => setShowEditDialog(true),
      showChevron: true,
    },
    {
      icon: Heart,
      title: 'Favorite',
      subtitle: 'Your favorite doctors',
      action: () => navigate('/favorites'),
      showChevron: true,
    },
    {
      icon: CreditCard,
      title: 'Payment Method',
      subtitle: 'Manage payment options',
      action: () => navigate('/payment'),
      showChevron: true,
    },
    {
      icon: Shield,
      title: 'Privacy Policy',
      subtitle: 'Read our privacy policy',
      action: () => navigate('/privacy'),
      showChevron: true,
    },
    {
      icon: Settings,
      title: 'Settings',
      subtitle: 'App preferences',
      action: () => navigate('/settings'),
      showChevron: true,
    },
    {
      icon: HelpCircle,
      title: 'Help',
      subtitle: 'Get support',
      action: () => navigate('/help'),
      showChevron: true,
    },
  ];

  const settingsItems = [
    {
      icon: Bell,
      title: 'Notifications',
      subtitle: 'Push notifications',
      action: () => setNotifications(!notifications),
      showSwitch: true,
      switchValue: notifications,
    },
    {
      icon: Moon,
      title: 'Dark Mode',
      subtitle: 'Toggle dark theme',
      action: () => setDarkMode(!darkMode),
      showSwitch: true,
      switchValue: darkMode,
    },
    {
      icon: Globe,
      title: 'Language',
      subtitle: 'English',
      action: () => navigate('/language'),
      showChevron: true,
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
            onClick={() => navigate('/home')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>

          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            My Profile
          </Typography>

          <Box width={48} /> {/* Spacer for centering */}
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Profile Header */}
        <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
          <Box position="relative" mb={2}>
            <Avatar
              src={user?.avatar}
              sx={{
                width: 120,
                height: 120,
                border: '4px solid white',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
              }}
            >
              {user?.name?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <IconButton
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                backgroundColor: '#3B82F6',
                color: 'white',
                width: 36,
                height: 36,
                '&:hover': { backgroundColor: '#2563EB' }
              }}
              onClick={() => setShowEditDialog(true)}
            >
              <Edit size={18} />
            </IconButton>
          </Box>

          <Typography variant="h5" fontWeight={600} color="#1F2937" mb={0.5}>
            {user?.name} {user?.lastName}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>

        {/* Menu Items */}
        <Box mb={4}>
          <List sx={{ backgroundColor: 'white', borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
            {menuItems.map((item, index) => (
              <React.Fragment key={item.title}>
                <ListItem
                  component="button"
                  onClick={item.action}
                  sx={{
                    py: 2,
                    '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.05)' }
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
                      <item.icon size={20} color="#3B82F6" />
                    </Box>
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    secondary={item.subtitle}
                    primaryTypographyProps={{ fontWeight: 500 }}
                  />
                  {item.showChevron && <ChevronRight size={20} color="#9CA3AF" />}
                </ListItem>
                {index < menuItems.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </Box>

        {/* Settings */}
        <Box mb={4}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Preferences
          </Typography>
          <List sx={{ backgroundColor: 'white', borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
            {settingsItems.map((item, index) => (
              <React.Fragment key={item.title}>
                <ListItem
                  component={!item.showSwitch ? 'button' : 'li'}
                  onClick={!item.showSwitch ? item.action : undefined}
                  sx={{
                    py: 2,
                    '&:hover': { backgroundColor: item.showSwitch ? 'transparent' : 'rgba(59, 130, 246, 0.05)' }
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
                      <item.icon size={20} color="#3B82F6" />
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
                  {item.showChevron && <ChevronRight size={20} color="#9CA3AF" />}
                </ListItem>
                {index < settingsItems.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </Box>

        {/* Logout */}
        <List sx={{ backgroundColor: 'white', borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
          <ListItem
            component="button"
            onClick={() => setShowLogoutDialog(true)}
            sx={{
              py: 2,
              '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.05)' }
            }}
          >
            <ListItemIcon>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LogOut size={20} color="#EF4444" />
              </Box>
            </ListItemIcon>
            <ListItemText
              primary="Logout"
              secondary="Sign out of your account"
              primaryTypographyProps={{ fontWeight: 500, color: '#EF4444' }}
            />
          </ListItem>
        </List>

        {/* Edit Profile Dialog */}
        <Dialog
          open={showEditDialog}
          onClose={() => setShowEditDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Edit Profile
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box display="flex" gap={2} mb={2}>
              <TextField
                fullWidth
                label="First Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                sx={{ mt: 1 }}
              />
              <TextField
                fullWidth
                label="Last Name"
                value={editForm.lastName}
                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                sx={{ mt: 1 }}
              />

            </Box>
            <TextField fullWidth label="Email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} sx={{ mb: 2 }} />
            <TextField fullWidth label="Country" value={editForm.country} onChange={e => setEditForm({ ...editForm, country: e.target.value })} sx={{ mb: 2 }} />
            <TextField fullWidth label="City" value={editForm.city} onChange={e => setEditForm({ ...editForm, city: e.target.value })} sx={{ mb: 2 }} />
            <TextField fullWidth label="Phone Number" value={editForm.phoneNumber} onChange={e => setEditForm({ ...editForm, phoneNumber: e.target.value })} sx={{ mb: 2 }} />
            <TextField fullWidth label="Avatar URL" value={editForm.avatar} onChange={e => setEditForm({ ...editForm, avatar: e.target.value })} sx={{ mb: 2 }} />

          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={() => setShowConfirmDialog(true)}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirmation Dialog */}
        <Dialog open={showConfirmDialog} onClose={() => setShowConfirmDialog(false)}>
          <DialogTitle>تأكيد التعديل</DialogTitle>
          <DialogContent>
            <Typography>هل أنت متأكد من أنك تريد تغيير هذه الإعدادات؟</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirmDialog(false)}>إلغاء</Button>
            <Button
              variant="contained"
              color="primary"
              onClick={async () => {
                await handleSaveProfile();
                setShowConfirmDialog(false);
              }}
            >
              نعم، تأكيد
            </Button>
          </DialogActions>
        </Dialog>

        {/* Logout Confirmation Dialog */}
        <Dialog
          open={showLogoutDialog}
          onClose={() => setShowLogoutDialog(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Confirm Logout
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to sign out of your account?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowLogoutDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};