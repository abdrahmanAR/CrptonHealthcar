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
  // CardContent,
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
  useTheme,
  useMediaQuery,
  Snackbar,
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
  Wifi,
  WifiOff,
} from 'lucide-react';

export const ChatScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user } = useAuthStore();
  const {
    contacts,
    messages,
    selectedChat,
    loading,
    error,
    connectionStatus,
    typingUsers,
    notifications,
    setSelectedChat,
    loadUserChats,
    loadChatMessages,
    sendMessage,
    markAsRead,
    clearError,
    initializeSignalR,
    disconnectSignalR,
    sendTypingStatus,
    removeNotification,
  } = useMessageStore();

  // Redirect if user is not authenticated
  if (!user?.id) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Handle selectedChat from navigation state
  useEffect(() => {
    const state = location.state as { selectedChat?: string };
    if (state?.selectedChat) {
      setSelectedChat(state.selectedChat);
    }
  }, [location.state, setSelectedChat]);
  
  const [message, setMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize SignalR connection
  useEffect(() => {
    if (user?.id) {
      initializeSignalR();
    }

    return () => {
      disconnectSignalR();
    };
  }, [user?.id, initializeSignalR, disconnectSignalR]);

  // Load user chats on component mount
  useEffect(() => {
    if (user?.id) {
      loadUserChats();
    }
  }, [user?.id, loadUserChats]);

  // Load chat messages when a chat is selected
  useEffect(() => {
    if (selectedChat && user?.id) {
      const parts = selectedChat.split('-');
      if (parts.length >= 10) {
        const patientId = parts.slice(0, 5).join('-');
        const doctorId = parts.slice(5, 10).join('-');
        loadChatMessages(patientId, doctorId);
        markAsRead(patientId, doctorId);
      }
    }
  }, [selectedChat, user?.id, loadChatMessages, markAsRead]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedChat]);

  // Handle typing status
  useEffect(() => {
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    if (isTyping && selectedChat) {
      sendTypingStatus(true);
      const timeout = setTimeout(() => {
        setIsTyping(false);
        sendTypingStatus(false);
      }, 3000);
      setTypingTimeout(timeout);
    }

    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [isTyping, selectedChat, sendTypingStatus]);

  const selectedContact = contacts.find(c => {
    if (!selectedChat || !c?.id) return false;
    const parts = selectedChat.split('-');
    if (parts.length >= 10) {
      const patientId = parts.slice(0, 5).join('-');
      const doctorId = parts.slice(5, 10).join('-');
      return c.id === doctorId || c.id === patientId;
    }
    return false;
  });

  const chatMessages = selectedChat ? messages[selectedChat] || [] : [];
  const isTypingInChat = selectedContact?.id && typingUsers.has(selectedContact.id);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault(); // Prevent form submission
    }
    
    if (!message.trim() || !selectedChat) return;

    const messageText = message.trim();
    setMessage(''); // Clear input immediately for better UX
    setIsTyping(false);
    sendTypingStatus(false);

    try {
      await sendMessage(messageText);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Don't re-throw the error to prevent page reload
      // The error is already handled in the store
    }
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#10B981';
      case 'connecting': return '#F59E0B';
      case 'reconnecting': return '#F59E0B';
      case 'disconnected': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <Wifi size={16} />;
      case 'connecting': return <CircularProgress size={16} />;
      case 'reconnecting': return <CircularProgress size={16} />;
      case 'disconnected': return <WifiOff size={16} />;
      default: return <WifiOff size={16} />;
    }
  };

  const MessageBubble = ({ message }: { message: Message }) => {
    const { user } = useAuthStore();
    
    // Check if message and user exist before accessing their properties
    if (!message?.id || !user?.id) {
      return null; // Don't render if message or user is not available
    }
    
    const isOwn = (user.roleUser === 1)
      ? message.patientId === user.id
      : message.doctorId === user.id;
    
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: isOwn ? 'flex-end' : 'flex-start',
          mb: 2,
          px: isMobile ? 1 : 2,
        }}
      >
        <Box
          sx={{
            maxWidth: isMobile ? '85%' : '75%',
            minWidth: '60px',
            backgroundColor: isOwn ? '#3B82F6' : 'white',
            color: isOwn ? 'white' : '#1F2937',
            borderRadius: 4,
            px: 2,
            py: 1.5,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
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
          <Typography 
            variant="body2" 
            sx={{ 
              mb: 0.5,
              lineHeight: 1.4,
              fontSize: isMobile ? '0.875rem' : '0.875rem',
            }}
          >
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
    
    // Check if user and contact exist before accessing their properties
    if (!user?.id || !contact?.id) {
      return null; // Don't render if user or contact is not available
    }
    
    // Ensure chatId is always patientId-doctorId order
    const isCurrentUserPatient = user.roleUser === 1;
    const chatId = isCurrentUserPatient 
      ? `${user.id}-${contact.id}` 
      : `${contact.id}-${user.id}`;
    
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
          px: isMobile ? 2 : 3,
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
            <Avatar src={contact.avatar} sx={{ width: isMobile ? 48 : 56, height: isMobile ? 48 : 56 }} />
          </Badge>
        </ListItemAvatar>
        
        <ListItemText
          primary={
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography 
                variant="subtitle1" 
                fontWeight={600}
                sx={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
              >
                {contact.name}
              </Typography>
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ fontSize: isMobile ? '0.75rem' : '0.75rem' }}
              >
                {formatTime(contact.lastMessageTime)}
              </Typography>
            </Box>
          }
          secondary={
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
              <Box display="flex" alignItems="center" gap={1} flex={1}>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ 
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: isMobile ? '120px' : '150px',
                    fontSize: isMobile ? '0.75rem' : '0.875rem',
                  }}
                >
                  {contact.isTyping ? 'Typing...' : contact.lastMessage}
                </Typography>
                {contact.isTyping && (
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#6B7280', animation: 'pulse 1s infinite' }} />
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#6B7280', animation: 'pulse 1s infinite', animationDelay: '0.2s' }} />
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#6B7280', animation: 'pulse 1s infinite', animationDelay: '0.4s' }} />
                  </Box>
                )}
              </Box>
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
        pb: isMobile ? 8 : 10,
        display: 'flex',
        flexDirection: 'column',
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
          <Toolbar sx={{ 
            justifyContent: 'space-between', 
            px: isMobile ? 1 : 2,
            minHeight: isMobile ? '56px' : '64px',
          }}>
            <IconButton 
              onClick={() => navigate('/home')}
              sx={{ color: '#3B82F6' }}
            >
              <ArrowLeft size={isMobile ? 20 : 24} />
            </IconButton>
            
            <Box display="flex" alignItems="center" gap={1}>
              <Typography 
                variant="h6" 
                fontWeight={600} 
                color="#3B82F6"
                sx={{ fontSize: isMobile ? '1.125rem' : '1.25rem' }}
              >
                Messages
              </Typography>
              <Box 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  color: getConnectionStatusColor(),
                  gap: 0.5 
                }}
              >
                {getConnectionStatusIcon()}
              </Box>
            </Box>
            
            <Box display="flex" gap={1}>
              <IconButton 
                onClick={() => navigate('/doctors')}
                sx={{ color: '#3B82F6' }}
                title="Start new chat"
              >
                <Search size={isMobile ? 20 : 24} />
              </IconButton>
              <IconButton sx={{ color: '#3B82F6' }}>
                <MoreVertical size={isMobile ? 20 : 24} />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        <Container 
          maxWidth="sm" 
          sx={{ 
            pt: 2,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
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
            <Card sx={{ 
              borderRadius: 4, 
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
            }}>
              {contacts.length === 0 ? (
                <Box p={isMobile ? 3 : 4} textAlign="center" flex={1} display="flex" flexDirection="column" justifyContent="center">
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Messages Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Start a conversation with a doctor to see your messages here.
                  </Typography>
                </Box>
              ) : (
                <List sx={{ p: 0, flex: 1 }}>
                  {contacts.filter(contact => contact?.id).map((contact, index) => (
                    <React.Fragment key={contact.id}>
                      <ContactItem contact={contact} />
                      {index < contacts.filter(contact => contact?.id).length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Card>
          )}
        </Container>

        {/* Notifications Snackbar */}
        {notifications.length > 0 && notifications[0]?.id && (
          <Snackbar
            open={notifications.length > 0}
            autoHideDuration={6000}
            onClose={() => removeNotification(notifications[0].id)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert 
              onClose={() => removeNotification(notifications[0].id)} 
              severity="info"
              sx={{ width: '100%' }}
            >
              {notifications[0].body}
            </Alert>
          </Snackbar>
        )}
      </Box>
    );
  }

  // Individual Chat View
  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F0F7FF 100%)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Chat Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'white',
          color: '#3B82F6',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
          flexShrink: 0,
        }}
      >
        <Toolbar sx={{ 
          px: isMobile ? 1 : 2,
          minHeight: isMobile ? '56px' : '64px',
        }}>
          <IconButton 
            onClick={() => setSelectedChat(null)}
            sx={{ color: '#3B82F6', mr: 1 }}
          >
            <ArrowLeft size={isMobile ? 20 : 24} />
          </IconButton>
          
          <Avatar 
            src={selectedContact?.avatar} 
            sx={{ width: isMobile ? 36 : 40, height: isMobile ? 36 : 40, mr: 2 }}
          />
          
          <Box flex={1} sx={{ minWidth: 0 }}>
            <Typography 
              variant="subtitle1" 
              fontWeight={600} 
              color="#1F2937"
              sx={{ 
                fontSize: isMobile ? '0.875rem' : '1rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {selectedContact?.name}
            </Typography>
            {selectedContact?.isDoctor && (
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ 
                  fontSize: isMobile ? '0.75rem' : '0.75rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {selectedContact.specialty}
              </Typography>
            )}
            <Box display="flex" alignItems="center" gap={1}>
              {selectedContact?.isOnline && (
                <Typography 
                  variant="caption" 
                  color="#10B981" 
                  sx={{ fontSize: isMobile ? '0.75rem' : '0.75rem' }}
                >
                  Online
                </Typography>
              )}
              {isTypingInChat && (
                <Typography 
                  variant="caption" 
                  color="#6B7280"
                  sx={{ fontSize: isMobile ? '0.75rem' : '0.75rem' }}
                >
                  • typing...
                </Typography>
              )}
            </Box>
          </Box>
          
          <Box display="flex" gap={0.5}>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Phone size={isMobile ? 18 : 20} />
            </IconButton>
            <IconButton sx={{ color: '#3B82F6' }}>
              <Video size={isMobile ? 18 : 20} />
            </IconButton>
            <IconButton sx={{ color: '#3B82F6' }}>
              <MoreVertical size={isMobile ? 18 : 20} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Messages Area */}
      <Box 
        flex={1} 
        sx={{ 
          overflowY: 'auto',
          overflowX: 'hidden',
          px: isMobile ? 1 : 2,
          py: 2,
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f0f7ff" fill-opacity="0.3"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          display: 'flex',
          flexDirection: 'column',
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
            {chatMessages.filter(msg => msg?.id).map((msg) => (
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
          p: isMobile ? 1.5 : 2,
          flexShrink: 0,
          pb: isMobile ? 2.5 : 2,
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
            <Paperclip size={isMobile ? 18 : 20} />
          </IconButton>
          
          <TextField
            fullWidth
            placeholder="Type a message..."
            value={message}
            onChange={handleMessageChange}
            onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
            disabled={loading}
            multiline
            maxRows={4}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 6,
                backgroundColor: '#F9FAFB',
                '& fieldset': { border: 'none' },
                minHeight: isMobile ? '40px' : '48px',
                fontSize: isMobile ? '0.875rem' : '1rem',
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton sx={{ color: '#6B7280' }} disabled={loading}>
                    <Smile size={isMobile ? 18 : 20} />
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
                '&:disabled': { backgroundColor: '#9CA3AF' },
                width: isMobile ? 40 : 48,
                height: isMobile ? 40 : 48,
              }}
            >
              {loading ? <CircularProgress size={isMobile ? 18 : 20} color="inherit" /> : <Send size={isMobile ? 18 : 20} />}
            </IconButton>
          ) : (
            <IconButton 
              sx={{ 
                color: '#6B7280',
                width: isMobile ? 40 : 48,
                height: isMobile ? 40 : 48,
              }}
              disabled={loading}
            >
              <Mic size={isMobile ? 18 : 20} />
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