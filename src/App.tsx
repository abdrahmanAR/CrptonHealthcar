import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';
import { useAuthStore } from './store/authStore';

// Components
import { SplashScreen } from './components/SplashScreen/SplashScreen';
import { WelcomeScreen } from './components/WelcomeScreen/WelcomeScreen';
import { LoginForm } from './components/Account/LoginForm';
import { RegisterForm } from './components/Account/RegisterForm';
import { HomeScreen } from './components/Home/HomeScreen';
import { DoctorsList } from './components/Doctors/DoctorsList';
import { AppointmentsList } from './components/Appointments/AppointmentsList';
import { ProfileScreen } from './components/Profile/ProfileScreen';
import { MainLayout } from './components/Layout/MainLayout';
import { NotificationsScreen } from './components/Notifications/NotificationsScreen';
import { ChatScreen } from './components/Chat/ChatScreen';
import { DoctorProfile } from './components/Doctors/DoctorProfile';
import { BookAppointment } from './components/Appointments/BookAppointment';
import { FavoritesScreen } from './components/Favorites/FavoritesScreen';
import { PaymentScreen } from './components/Payment/PaymentScreen';
import { PrivacyScreen } from './components/Privacy/PrivacyScreen';
import { SettingsScreen } from './components/Settings/SettingsScreen';
import { HelpScreen } from './components/Help/HelpScreen';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/welcome" replace />;
};

// Public Route Component (redirect to home if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/home" replace />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Initial Route */}
          <Route path="/" element={<SplashScreen />} />
          
          {/* Public Routes */}
          <Route path="/welcome" element={
            <PublicRoute>
              <WelcomeScreen />
            </PublicRoute>
          } />
          <Route path="/login" element={
            <PublicRoute>
              <LoginForm />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <RegisterForm />
            </PublicRoute>
          } />
            
          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="home" element={<HomeScreen />} />
            <Route path="doctors" element={<DoctorsList />} />
            <Route path="doctors/:id" element={<DoctorProfile />} />
            <Route path="doctors/:id/book" element={<BookAppointment />} />
            <Route path="appointments" element={<AppointmentsList />} />
            <Route path="chat" element={<ChatScreen />} />
            <Route path="profile" element={<ProfileScreen />} />
            <Route path="notifications" element={<NotificationsScreen />} />
            <Route path="records" element={<div>Records Coming Soon</div>} />
            <Route path="favorites" element={<FavoritesScreen />} />
            <Route path="payment" element={<PaymentScreen />} />
            <Route path="privacy" element={<PrivacyScreen />} />
            <Route path="settings" element={<SettingsScreen />} />
            <Route path="help" element={<HelpScreen />} />
          </Route>
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;