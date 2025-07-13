import React from 'react';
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
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Shield,
  Eye,
  Lock,
  Database,
  Users,
  Globe,
  FileText,
  AlertTriangle,
} from 'lucide-react';

export const PrivacyScreen: React.FC = () => {
  const navigate = useNavigate();

  const privacySections = [
    {
      icon: <Database size={24} color="#3B82F6" />,
      title: 'Data Collection',
      description: 'Information we collect and how we use it',
      content: 'We collect personal information such as your name, email, medical history, and appointment details to provide healthcare services. This data is used solely for medical purposes and improving our services.',
    },
    {
      icon: <Shield size={24} color="#10B981" />,
      title: 'Data Protection',
      description: 'How we protect your information',
      content: 'Your data is encrypted using industry-standard security measures. We use SSL encryption for data transmission and secure servers for data storage. Access to your information is restricted to authorized medical personnel only.',
    },
    {
      icon: <Eye size={24} color="#8B5CF6" />,
      title: 'Data Sharing',
      description: 'Who we share your data with',
      content: 'We do not sell or share your personal information with third parties for marketing purposes. Medical information may be shared with healthcare providers involved in your care, with your explicit consent.',
    },
    {
      icon: <Users size={24} color="#F59E0B" />,
      title: 'Your Rights',
      description: 'Your privacy rights and controls',
      content: 'You have the right to access, update, or delete your personal information. You can also request a copy of your data or restrict its processing. Contact us to exercise these rights.',
    },
    {
      icon: <Globe size={24} color="#EF4444" />,
      title: 'Cookies & Tracking',
      description: 'How we use cookies and tracking',
      content: 'We use cookies to improve your experience and analyze app usage. You can control cookie settings in your browser. We do not use tracking for advertising purposes.',
    },
    {
      icon: <FileText size={24} color="#6B7280" />,
      title: 'Policy Updates',
      description: 'Changes to this privacy policy',
      content: 'We may update this privacy policy from time to time. We will notify you of any significant changes via email or app notification. Continued use of the app constitutes acceptance of the updated policy.',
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
            Privacy Policy
          </Typography>
          
          <Box width={48} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Header Info */}
        <Card sx={{ mb: 3, borderRadius: 4, backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <Shield size={48} color="#3B82F6" />
            <Typography variant="h6" fontWeight={600} color="#3B82F6" mt={2} mb={1}>
              Your Privacy Matters
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last updated: January 2024
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              We are committed to protecting your personal information and medical data.
            </Typography>
          </CardContent>
        </Card>

        {/* Privacy Sections */}
        <Box>
          {privacySections.map((section, index) => (
            <Card 
              key={index}
              sx={{ 
                mb: 2,
                borderRadius: 4,
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" gap={2} mb={2}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 3,
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {section.icon}
                  </Box>
                  
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="#1F2937" mb={0.5}>
                      {section.title}
                    </Typography>
                    <Typography variant="body2" color="#3B82F6" fontWeight={500} mb={1}>
                      {section.description}
                    </Typography>
                  </Box>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {section.content}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Contact Info */}
        <Card sx={{ mt: 3, borderRadius: 4, backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <CardContent sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <AlertTriangle size={24} color="#EF4444" />
              <Typography variant="h6" fontWeight={600} color="#EF4444">
                Questions or Concerns?
              </Typography>
            </Box>
            
            <Typography variant="body2" color="text.secondary" mb={2}>
              If you have any questions about this privacy policy or how we handle your data, please contact us:
            </Typography>
            
            <List dense>
              <ListItem>
                <ListItemText 
                  primary="Email: privacy@crpton.com"
                  primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Phone: +1 (555) 123-4567"
                  primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Address: 123 Medical Center, Health City"
                  primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};