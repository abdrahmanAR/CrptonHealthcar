import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  IconButton,
  TextField,
  InputAdornment,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  Chip,
  Badge,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { 
  ArrowLeft,
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  MoreVertical,
  Search,
  Mic,
  Camera,
  Image,
  File,
  Check,
  CheckCheck,
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  timestamp: Date;
  isOwn: boolean;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
}

interface ChatContact {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  isDoctor: boolean;
  specialty?: string;
}

export const ChatScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sample chat contacts
  const [contacts] = useState<ChatContact[]>([
    {
      id: '1',
      name: 'Dr. Olivia Turner',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      lastMessage: 'Your test results are ready. Please check them.',
      timestamp: '2 min',
      unreadCount: 2,
      isOnline: true,
      isDoctor: true,
      specialty: 'Dermato-Endocrinology',
    },
    {
      id: '2',
      name: 'Dr. Alexander Bennett',
      avatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      lastMessage: 'Thank you for the consultation today.',
      timestamp: '1 hour',
      unreadCount: 0,
      isOnline: false,
      isDoctor: true,
      specialty: 'Dermato-Genetics',
    },
    {
      id: '3',
      name: 'Dr. Sophia Martinez',
      avatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      lastMessage: 'Please take the medication as prescribed.',
      timestamp: '3 hours',
      unreadCount: 1,
      isOnline: true,
      isDoctor: true,
      specialty: 'Cosmetic Bioengineering',
    },
    {
      id: '4',
      name: 'Medical Support',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      lastMessage: 'How can we help you today?',
      timestamp: 'Yesterday',
      unreadCount: 0,
      isOnline: true,
      isDoctor: false,
    },
  ]);

  // Sample messages for selected chat
  const [messages, setMessages] = useState<{ [key: string]: Message[] }>({
    '1': [
      {
        id: '1',
        text: 'Hello Dr. Turner, I have some questions about my skin condition.',
        timestamp: new Date(Date.now() - 3600000),
        isOwn: true,
        status: 'read',
        type: 'text',
      },
      {
        id: '2',
        text: 'Hello! I\'d be happy to help. What specific concerns do you have?',
        timestamp: new Date(Date.now() - 3500000),
        isOwn: false,
        status: 'read',
        type: 'text',
      },
      {
        id: '3',
        text: 'I\'ve been experiencing some redness and irritation on my face.',
        timestamp: new Date(Date.now() - 3400000),
        isOwn: true,
        status: 'read',
        type: 'text',
      },
      {
        id: '4',
        text: 'I see. Can you tell me when this started and if you\'ve used any new products recently?',
        timestamp: new Date(Date.now() - 3300000),
        isOwn: false,
        status: 'read',
        type: 'text',
      },
      {
        id: '5',
        text: 'It started about a week ago. I did try a new moisturizer.',
        timestamp: new Date(Date.now() - 3200000),
        isOwn: true,
        status: 'read',
        type: 'text',
      },
      {
        id: '6',
        text: 'That could be the cause. I recommend stopping the new product and using a gentle cleanser. Your test results are ready. Please check them.',
        timestamp: new Date(Date.now() - 120000),
        isOwn: false,
        status: 'delivered',
        type: 'text',
      },
    ],
  });

  const selectedContact = contacts.find(c => c.id === selectedChat);
  const chatMessages = selectedChat ? messages[selectedChat] || [] : [];

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!message.trim() || !selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: message,
      timestamp: new Date(),
      isOwn: true,
      status: 'sent',
      type: 'text',
    };

    setMessages(prev => ({
      ...prev,
      [selectedChat]: [...(prev[selectedChat] || []), newMessage],
    }));

    setMessage('');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const MessageBubble = ({ message }: { message: Message }) => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: message.isOwn ? 'flex-end' : 'flex-start',
        mb: 1,
      }}
    >
      <Box
        sx={{
          maxWidth: '75%',
          backgroundColor: message.isOwn ? '#3B82F6' : 'white',
          color: message.isOwn ? 'white' : '#1F2937',
          borderRadius: 4,
          px: 2,
          py: 1.5,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          position: 'relative',
          '&::before': message.isOwn ? {
            content: '""',
            position: 'absolute',
            right: -8,
            top: 8,
            width: 0,
            height: 0,
            borderLeft: '8px solid #3B82F6',
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
          } : {
            content: '""',
            position: 'absolute',
            left: -8,
            top: 8,
            width: 0,
            height: 0,
            borderRight: '8px solid white',
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
          },
        }}
      >
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          {message.text}
        </Typography>
        
        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={0.5}>
          <Typography 
            variant="caption" 
            sx={{ 
              fontSize: '0.75rem',
              opacity: 0.8,
              color: message.isOwn ? 'rgba(255, 255, 255, 0.8)' : '#6B7280'
            }}
          >
            {formatTime(message.timestamp)}
          </Typography>
          
          {message.isOwn && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {message.status === 'read' ? (
                <CheckCheck size={14} color="rgba(255, 255, 255, 0.8)" />
              ) : (
                <Check size={14} color="rgba(255, 255, 255, 0.8)" />
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );

  const ContactItem = ({ contact }: { contact: ChatContact }) => (
    <ListItem 
      button 
      onClick={() => setSelectedChat(contact.id)}
      sx={{ 
        py: 2,
        backgroundColor: selectedChat === contact.id ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
        '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.05)' }
      }}
    >
      <ListItemAvatar>
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          badgeContent={
            contact.isOnline ? (
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  border: '2px solid white',
                }}
              />
            ) : null
          }
        >
          <Avatar src={contact.avatar} sx={{ width: 56, height: 56 }} />
        </Badge>
      </ListItemAvatar>
      
      <ListItemText
        primary={
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="subtitle1" fontWeight={600}>
              {contact.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {contact.timestamp}
            </Typography>
          </Box>
        }
        secondary={
          <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ 
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '200px'
              }}
            >
              {contact.lastMessage}
            </Typography>
            {contact.unreadCount > 0 && (
              <Chip
                label={contact.unreadCount}
                size="small"
                sx={{
                  backgroundColor: '#3B82F6',
                  color: 'white',
                  minWidth: 20,
                  height: 20,
                  fontSize: '0.75rem',
                }}
              />
            )}
          </Box>
        }
      />
    </ListItem>
  );

  if (!selectedChat) {
    // Chat List View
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
              Messages
            </Typography>
            
            <Box display="flex" gap={1}>
              <IconButton sx={{ color: '#3B82F6' }}>
                <Search size={24} />
              </IconButton>
              <IconButton sx={{ color: '#3B82F6' }}>
                <MoreVertical size={24} />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        <Container maxWidth="sm" sx={{ pt: 2 }}>
          {/* Chat List */}
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <List sx={{ p: 0 }}>
              {contacts.map((contact, index) => (
                <React.Fragment key={contact.id}>
                  <ContactItem contact={contact} />
                  {index < contacts.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Card>
        </Container>
      </Box>
    );
  }

  // Individual Chat View
  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F0F7FF 100%)',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Chat Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'white',
          color: '#3B82F6',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        }}
      >
        <Toolbar sx={{ px: 2 }}>
          <IconButton 
            onClick={() => setSelectedChat(null)}
            sx={{ color: '#3B82F6', mr: 1 }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Avatar 
            src={selectedContact?.avatar} 
            sx={{ width: 40, height: 40, mr: 2 }}
          />
          
          <Box flex={1}>
            <Typography variant="subtitle1" fontWeight={600} color="#1F2937">
              {selectedContact?.name}
            </Typography>
            {selectedContact?.isDoctor && (
              <Typography variant="caption" color="text.secondary">
                {selectedContact.specialty}
              </Typography>
            )}
            {selectedContact?.isOnline && (
              <Typography variant="caption" color="#10B981" display="block">
                Online
              </Typography>
            )}
          </Box>
          
          <Box display="flex" gap={1}>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Phone size={20} />
            </IconButton>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Video size={20} />
            </IconButton>
            <IconButton sx={{ color: '#3B82F6' }}>
              <MoreVertical size={20} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Messages Area */}
      <Box 
        flex={1} 
        sx={{ 
          overflowY: 'auto',
          px: 2,
          py: 2,
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f0f7ff" fill-opacity="0.3"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }}
      >
        {chatMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </Box>

      {/* Message Input */}
      <Box 
        sx={{ 
          backgroundColor: 'white',
          borderTop: '1px solid rgba(0, 0, 0, 0.08)',
          p: 2,
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton 
            onClick={() => setShowAttachments(true)}
            sx={{ color: '#6B7280' }}
          >
            <Paperclip size={20} />
          </IconButton>
          
          <TextField
            fullWidth
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 6,
                backgroundColor: '#F9FAFB',
                '& fieldset': { border: 'none' },
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton sx={{ color: '#6B7280' }}>
                    <Smile size={20} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          {message.trim() ? (
            <IconButton 
              onClick={handleSendMessage}
              sx={{ 
                backgroundColor: '#3B82F6',
                color: 'white',
                '&:hover': { backgroundColor: '#2563EB' }
              }}
            >
              <Send size={20} />
            </IconButton>
          ) : (
            <IconButton sx={{ color: '#6B7280' }}>
              <Mic size={20} />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Attachments Dialog */}
      <Dialog 
        open={showAttachments} 
        onClose={() => setShowAttachments(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Send Attachment
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2}>
            <Button
              startIcon={<Camera size={20} />}
              variant="outlined"
              fullWidth
              sx={{ justifyContent: 'flex-start', py: 1.5 }}
            >
              Camera
            </Button>
            <Button
              startIcon={<Image size={20} />}
              variant="outlined"
              fullWidth
              sx={{ justifyContent: 'flex-start', py: 1.5 }}
            >
              Gallery
            </Button>
            <Button
              startIcon={<File size={20} />}
              variant="outlined"
              fullWidth
              sx={{ justifyContent: 'flex-start', py: 1.5 }}
            >
              Document
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAttachments(false)}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};