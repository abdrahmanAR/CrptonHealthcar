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
import { EnhancedHomeScreen } from './components/enhanced/EnhancedHomeScreen';
import { MainLayout } from './components/Layout/MainLayout';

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
            <Route path="home" element={<EnhancedHomeScreen />} />
            <Route path="doctors" element={<DoctorsList />} />
            <Route path="appointments" element={<AppointmentsList />} />
            <Route path="chat" element={<div>Chat Coming Soon</div>} />
            <Route path="profile" element={<ProfileScreen />} />
            <Route path="notifications" element={<div>Notifications Coming Soon</div>} />
            <Route path="records" element={<div>Records Coming Soon</div>} />
          </Route>
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;