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
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useMessageStore, type Message, type ChatContact } from '../../store/messageStore';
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



export const ChatScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const {
    contacts,
    messages,
    selectedChat,
    loading,
    error,
    setSelectedChat,
    loadUserChats,
    loadChatMessages,
    sendMessage,
    markAsRead,
    clearError,
  } = useMessageStore();

  // Handle selectedChat from navigation state
  useEffect(() => {
    const state = location.state as { selectedChat?: string };
    if (state?.selectedChat) {
      setSelectedChat(state.selectedChat);
    }
  }, [location.state, setSelectedChat]);
  
  const [message, setMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load user chats on component mount
  useEffect(() => {
    if (user?.id) {
      loadUserChats();
    }
  }, [user?.id, loadUserChats]);

  // Load chat messages when a chat is selected
  useEffect(() => {
    if (selectedChat && user?.id) {
      // GUIDs contain 5 parts separated by '-': 8-4-4-4-12 format
      const parts = selectedChat.split('-');
      console.log('SelectedChat parts:', parts);
      console.log('SelectedChat parts length:', parts.length);
      console.log('SelectedChat full:', selectedChat);
      if (parts.length >= 10) { // 5 parts for patient + 5 parts for doctor = 10 total
        // Full GUIDs: 8-4-4-4-12 format for each GUID
        const patientId = parts.slice(0, 5).join('-');
        const doctorId = parts.slice(5, 10).join('-');
        console.log('Loading chat with patientId:', patientId, 'doctorId:', doctorId);
        console.log('PatientId length:', patientId.length);
        console.log('DoctorId length:', doctorId.length);
        loadChatMessages(patientId, doctorId);
        // Mark messages as read when chat is opened
        markAsRead(patientId, doctorId);
      } else {
        console.error('Invalid chat ID format:', selectedChat);
        console.error('Parts:', parts);
      }
    }
  }, [selectedChat, user?.id, loadChatMessages, markAsRead]);

  const selectedContact = contacts.find(c => {
    if (!selectedChat) return false;
    const parts = selectedChat.split('-');
    if (parts.length >= 10) { // 5 parts for patient + 5 parts for doctor = 10 total
      const patientId = parts.slice(0, 5).join('-');
      const doctorId = parts.slice(5, 10).join('-');
      return c.id === doctorId || c.id === patientId;
    }
    return false;
  });
  const chatMessages = selectedChat ? messages[selectedChat] || [] : [];

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedChat) return;

    try {
      await sendMessage(message.trim());
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const MessageBubble = ({ message }: { message: Message }) => {
    const { user } = useAuthStore();
    const isOwn = message.patientId === user?.id;
    
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: isOwn ? 'flex-end' : 'flex-start',
          mb: 1,
        }}
      >
        <Box
          sx={{
            maxWidth: '75%',
            backgroundColor: isOwn ? '#3B82F6' : 'white',
            color: isOwn ? 'white' : '#1F2937',
            borderRadius: 4,
            px: 2,
            py: 1.5,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            '&::before': isOwn ? {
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
                color: isOwn ? 'rgba(255, 255, 255, 0.8)' : '#6B7280'
              }}
            >
              {formatTime(message.timestamp)}
            </Typography>
            
            {isOwn && (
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
  };

  const ContactItem = ({ contact }: { contact: ChatContact }) => {
    const { user } = useAuthStore();
    // Create chatId with full GUIDs
    const chatId = user?.id === contact.id 
      ? `${contact.id}-${user.id}` 
      : `${user?.id}-${contact.id}`;
    
    const formatTime = (date: Date) => {
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'now';
      if (minutes < 60) return `${minutes}m`;
      if (hours < 24) return `${hours}h`;
      if (days < 7) return `${days}d`;
      return date.toLocaleDateString();
    };

    return (
      <ListItem 
        onClick={() => setSelectedChat(chatId)}
        sx={{ 
          py: 2,
          backgroundColor: selectedChat === chatId ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
          '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.05)' },
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'flex-start'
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
                {formatTime(contact.lastMessageTime)}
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
  };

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
              <IconButton 
                onClick={() => navigate('/doctors')}
                sx={{ color: '#3B82F6' }}
                title="Start new chat"
              >
                <Search size={24} />
              </IconButton>
              <IconButton sx={{ color: '#3B82F6' }}>
                <MoreVertical size={24} />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        <Container maxWidth="sm" sx={{ pt: 2 }}>
          {/* Error Alert */}
          {error && (
            <Alert 
              severity="error" 
              onClose={clearError}
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>
          )}

          {/* Loading State */}
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" py={4}>
              <CircularProgress />
            </Box>
          ) : (
            /* Chat List */
            <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
              {contacts.length === 0 ? (
                <Box p={4} textAlign="center">
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Messages Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Start a conversation with a doctor to see your messages here.
                  </Typography>
                </Box>
              ) : (
                <List sx={{ p: 0 }}>
                  {contacts.map((contact, index) => (
                    <React.Fragment key={contact.id}>
                      <ContactItem contact={contact} />
                      {index < contacts.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Card>
          )}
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
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <CircularProgress />
          </Box>
        ) : chatMessages.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <Typography variant="h6" color="text.secondary">
              No messages yet. Start the conversation!
            </Typography>
          </Box>
        ) : (
          <>
            {chatMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </Box>

      {/* Message Input */}
      <Box 
        sx={{ 
          backgroundColor: 'white',
          borderTop: '1px solid rgba(0, 0, 0, 0.08)',
          p: 2,
        }}
      >
        {error && (
          <Alert 
            severity="error" 
            onClose={clearError}
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}
        
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton 
            onClick={() => setShowAttachments(true)}
            sx={{ color: '#6B7280' }}
            disabled={loading}
          >
            <Paperclip size={20} />
          </IconButton>
          
          <TextField
            fullWidth
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
            disabled={loading}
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
                  <IconButton sx={{ color: '#6B7280' }} disabled={loading}>
                    <Smile size={20} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          {message.trim() ? (
            <IconButton 
              onClick={handleSendMessage}
              disabled={loading}
              sx={{ 
                backgroundColor: '#3B82F6',
                color: 'white',
                '&:hover': { backgroundColor: '#2563EB' },
                '&:disabled': { backgroundColor: '#9CA3AF' }
              }}
            >
              {loading ? <CircularProgress size={20} color="inherit" /> : <Send size={20} />}
            </IconButton>
          ) : (
            <IconButton sx={{ color: '#6B7280' }} disabled={loading}>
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