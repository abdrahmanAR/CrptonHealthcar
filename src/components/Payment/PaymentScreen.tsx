import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Button,
  IconButton,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  CreditCard,
  Smartphone,
  Wallet,
  Plus,
  Edit,
  Trash2,
  Shield,
  CheckCircle,
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet' | 'bank';
  name: string;
  details: string;
  isDefault: boolean;
  icon: React.ReactNode;
}

export const PaymentScreen: React.FC = () => {
  const navigate = useNavigate();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      name: 'Visa Card',
      details: '**** **** **** 1234',
      isDefault: true,
      icon: <CreditCard size={24} color="#3B82F6" />,
    },
    {
      id: '2',
      type: 'wallet',
      name: 'Apple Pay',
      details: 'john.doe@email.com',
      isDefault: false,
      icon: <Smartphone size={24} color="#000000" />,
    },
    {
      id: '3',
      type: 'wallet',
      name: 'PayPal',
      details: 'john.doe@email.com',
      isDefault: false,
      icon: <Wallet size={24} color="#0070BA" />,
    },
  ]);

  const PaymentMethodCard = ({ method }: { method: PaymentMethod }) => (
    <Card 
      sx={{ 
        mb: 2,
        borderRadius: 4,
        backgroundColor: method.isDefault ? 'rgba(59, 130, 246, 0.08)' : 'white',
        border: method.isDefault ? '2px solid #3B82F6' : '1px solid rgba(0, 0, 0, 0.08)',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {method.icon}
            </Box>
            
            <Box>
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {method.name}
                </Typography>
                {method.isDefault && (
                  <Chip 
                    label="Default" 
                    size="small" 
                    sx={{ 
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      fontSize: '0.7rem',
                      height: 20
                    }} 
                  />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {method.details}
              </Typography>
            </Box>
          </Box>
          
          <Box display="flex" gap={1}>
            <IconButton 
              size="small"
              sx={{ 
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.2)' }
              }}
            >
              <Edit size={16} color="#3B82F6" />
            </IconButton>
            <IconButton 
              size="small"
              sx={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.2)' }
              }}
            >
              <Trash2 size={16} color="#EF4444" />
            </IconButton>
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
            onClick={() => navigate('/profile')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Payment Methods
          </Typography>
          
          <IconButton 
            onClick={() => setShowAddDialog(true)}
            sx={{ color: '#3B82F6' }}
          >
            <Plus size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Security Notice */}
        <Card sx={{ mb: 3, borderRadius: 4, backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <CardContent sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <Shield size={24} color="#10B981" />
              <Box>
                <Typography variant="subtitle2" fontWeight={600} color="#10B981" mb={0.5}>
                  Secure Payments
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Your payment information is encrypted and secure
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Box mb={3}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Saved Payment Methods
          </Typography>
          
          {paymentMethods.map((method) => (
            <PaymentMethodCard key={method.id} method={method} />
          ))}
        </Box>

        {/* Add New Payment Method */}
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Plus size={20} />}
          onClick={() => setShowAddDialog(true)}
          sx={{
            py: 2,
            borderRadius: 4,
            borderColor: '#3B82F6',
            color: '#3B82F6',
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 500,
            '&:hover': {
              borderColor: '#2563EB',
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
            }
          }}
        >
          Add New Payment Method
        </Button>

        {/* Recent Transactions */}
        <Box mt={4}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, px: 1 }}>
            Recent Transactions
          </Typography>
          
          <Card sx={{ borderRadius: 4 }}>
            <List>
              {[
                { doctor: 'Dr. Sarah Johnson', amount: '$150', date: 'Today', status: 'Completed' },
                { doctor: 'Dr. Michael Chen', amount: '$120', date: 'Yesterday', status: 'Completed' },
                { doctor: 'Dr. Emily Rodriguez', amount: '$100', date: '2 days ago', status: 'Completed' },
              ].map((transaction, index) => (
                <React.Fragment key={index}>
                  <ListItem sx={{ py: 2 }}>
                    <ListItemIcon>
                      <CheckCircle size={20} color="#10B981" />
                    </ListItemIcon>
                    <ListItemText
                      primary={transaction.doctor}
                      secondary={transaction.date}
                    />
                    <Box textAlign="right">
                      <Typography variant="subtitle2" fontWeight={600}>
                        {transaction.amount}
                      </Typography>
                      <Typography variant="caption" color="#10B981">
                        {transaction.status}
                      </Typography>
                    </Box>
                  </ListItem>
                  {index < 2 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Card>
        </Box>

        {/* Add Payment Method Dialog */}
        <Dialog 
          open={showAddDialog} 
          onClose={() => setShowAddDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Add Payment Method
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box display="flex" flexDirection="column" gap={2} mt={1}>
              <Button
                variant="outlined"
                startIcon={<CreditCard size={20} />}
                fullWidth
                sx={{ 
                  py: 2, 
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  borderRadius: 2,
                }}
              >
                Credit/Debit Card
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<Smartphone size={20} />}
                fullWidth
                sx={{ 
                  py: 2, 
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  borderRadius: 2,
                }}
              >
                Apple Pay
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<Wallet size={20} />}
                fullWidth
                sx={{ 
                  py: 2, 
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  borderRadius: 2,
                }}
              >
                PayPal
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};