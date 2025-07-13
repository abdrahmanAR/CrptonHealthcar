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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
  Book,
  Video,
  FileText,
  ChevronDown,
  Send,
  Search,
  Clock,
  CheckCircle,
} from 'lucide-react';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export const HelpScreen: React.FC = () => {
  const navigate = useNavigate();
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const faqs: FAQ[] = [
    {
      id: '1',
      question: 'How do I book an appointment?',
      answer: 'You can book an appointment by browsing doctors, selecting your preferred doctor, and clicking the "Book Now" button. Choose your preferred date and time, then confirm your booking.',
      category: 'Booking',
    },
    {
      id: '2',
      question: 'Can I cancel or reschedule my appointment?',
      answer: 'Yes, you can cancel or reschedule your appointment up to 24 hours before the scheduled time. Go to "My Appointments" and select the appointment you want to modify.',
      category: 'Booking',
    },
    {
      id: '3',
      question: 'How do I add a payment method?',
      answer: 'Go to Profile > Payment Methods > Add New Payment Method. You can add credit cards, PayPal, or Apple Pay. All payment information is securely encrypted.',
      category: 'Payment',
    },
    {
      id: '4',
      question: 'Is my medical information secure?',
      answer: 'Yes, we use industry-standard encryption to protect your medical information. All data is stored securely and only accessible to authorized healthcare providers involved in your care.',
      category: 'Privacy',
    },
    {
      id: '5',
      question: 'How do video consultations work?',
      answer: 'Video consultations are conducted through our secure platform. You\'ll receive a notification when it\'s time for your appointment with a link to join the video call.',
      category: 'Consultations',
    },
    {
      id: '6',
      question: 'Can I message my doctor directly?',
      answer: 'Yes, you can send messages to your doctor through the chat feature. Doctors typically respond within 24 hours during business days.',
      category: 'Communication',
    },
  ];

  const helpCategories = [
    {
      icon: <Book size={24} color="#3B82F6" />,
      title: 'User Guide',
      description: 'Learn how to use the app',
      action: () => {},
    },
    {
      icon: <Video size={24} color="#10B981" />,
      title: 'Video Tutorials',
      description: 'Watch step-by-step guides',
      action: () => {},
    },
    {
      icon: <FileText size={24} color="#8B5CF6" />,
      title: 'Terms of Service',
      description: 'Read our terms and conditions',
      action: () => {},
    },
    {
      icon: <MessageCircle size={24} color="#F59E0B" />,
      title: 'Contact Support',
      description: 'Get help from our team',
      action: () => setShowContactDialog(true),
    },
  ];

  const contactOptions = [
    {
      icon: <Phone size={20} color="#3B82F6" />,
      title: 'Phone Support',
      subtitle: '+1 (555) 123-4567',
      availability: '24/7 Available',
    },
    {
      icon: <Mail size={20} color="#10B981" />,
      title: 'Email Support',
      subtitle: 'support@crpton.com',
      availability: 'Response within 24h',
    },
    {
      icon: <MessageCircle size={20} color="#8B5CF6" />,
      title: 'Live Chat',
      subtitle: 'Chat with our team',
      availability: 'Mon-Fri 9AM-6PM',
    },
  ];

  const filteredFAQs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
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
            onClick={() => navigate('/profile')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Help & Support
          </Typography>
          
          <Box width={48} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Welcome Card */}
        <Card sx={{ mb: 3, borderRadius: 4, backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <HelpCircle size={48} color="#3B82F6" />
            <Typography variant="h6" fontWeight={600} color="#3B82F6" mt={2} mb={1}>
              How can we help you?
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Find answers to common questions or contact our support team
            </Typography>
          </CardContent>
        </Card>

        {/* Help Categories */}
        <Box mb={3}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Help Categories
          </Typography>
          
          <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
            {helpCategories.map((category, index) => (
              <Card 
                key={index}
                sx={{ 
                  borderRadius: 4,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': { 
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                  }
                }}
                onClick={category.action}
              >
                <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 3,
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 1.5,
                    }}
                  >
                    {category.icon}
                  </Box>
                  <Typography variant="subtitle2" fontWeight={600} mb={0.5}>
                    {category.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {category.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Search FAQs */}
        <Box mb={3}>
          <TextField
            fullWidth
            placeholder="Search frequently asked questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ 
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'white',
                borderRadius: 4,
                '& fieldset': { border: '1px solid rgba(59, 130, 246, 0.2)' },
                '&:hover fieldset': { borderColor: '#3B82F6' },
                '&.Mui-focused fieldset': { borderColor: '#3B82F6' },
              }
            }}
            InputProps={{
              startAdornment: <Search size={20} color="#6B7280" style={{ marginRight: 8 }} />,
            }}
          />
        </Box>

        {/* FAQs */}
        <Box mb={3}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Frequently Asked Questions
          </Typography>
          
          {filteredFAQs.map((faq) => (
            <Accordion 
              key={faq.id}
              sx={{ 
                mb: 1,
                borderRadius: 3,
                '&:before': { display: 'none' },
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              }}
            >
              <AccordionSummary 
                expandIcon={<ChevronDown size={20} />}
                sx={{ 
                  borderRadius: 3,
                  '&.Mui-expanded': { borderRadius: '12px 12px 0 0' }
                }}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip 
                    label={faq.category} 
                    size="small" 
                    sx={{ 
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      color: '#3B82F6',
                      fontSize: '0.7rem'
                    }} 
                  />
                  <Typography variant="subtitle2" fontWeight={500}>
                    {faq.question}
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        {/* Contact Options */}
        <Box>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Contact Support
          </Typography>
          
          <Card sx={{ borderRadius: 4 }}>
            <List sx={{ p: 0 }}>
              {contactOptions.map((option, index) => (
                <React.Fragment key={index}>
                  <ListItem 
                    button
                    sx={{ py: 2 }}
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
                        {option.icon}
                      </Box>
                    </ListItemIcon>
                    
                    <ListItemText
                      primary={option.title}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {option.subtitle}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                            <Clock size={12} color="#10B981" />
                            <Typography variant="caption" color="#10B981">
                              {option.availability}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < contactOptions.length - 1 && <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', mx: 2 }} />}
                </React.Fragment>
              ))}
            </List>
          </Card>
        </Box>

        {/* Contact Dialog */}
        <Dialog 
          open={showContactDialog} 
          onClose={() => setShowContactDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Contact Support
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Describe your issue and we'll get back to you as soon as possible.
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Describe your issue..."
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowContactDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              startIcon={<Send size={16} />}
              onClick={() => {
                setShowContactDialog(false);
                setContactMessage('');
                // Handle send message logic
              }}
            >
              Send Message
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};