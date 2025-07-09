import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  IconButton,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Badge,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { 
  ArrowLeft,
  Search,
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  Info,
  MessageCircle,
  Check,
  CheckCheck,
  Clock,
  Plus,
  Camera,
  Mic,
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'doctor';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'voice';
}

interface Chat {
  id: string;
  doctorName: string;
  doctorAvatar: string;
  doctorSpecialty: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline: boolean;
  messages: Message[];
}

export const ChatScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sample chat data
  const [chats, setChats] = useState<Chat[]>([
    {
      id: '1',
      doctorName: 'Dr. Olivia Turner',
      doctorAvatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      doctorSpecialty: 'Dermato-Endocrinology',
      lastMessage: 'شكراً لك، سأرسل لك التقرير قريباً',
      lastMessageTime: '2:30 PM',
      unreadCount: 2,
      isOnline: true,
      messages: [
        {
          id: '1',
          text: 'مرحباً دكتور، كيف حال النتائج؟',
          sender: 'user',
          timestamp: new Date(2024, 0, 15, 14, 20),
          status: 'read',
          type: 'text',
        },
        {
          id: '2',
          text: 'مرحباً، النتائج جيدة جداً. لا توجد مشاكل',
          sender: 'doctor',
          timestamp: new Date(2024, 0, 15, 14, 25),
          status: 'read',
          type: 'text',
        },
        {
          id: '3',
          text: 'هذا رائع! متى الموعد القادم؟',
          sender: 'user',
          timestamp: new Date(2024, 0, 15, 14, 28),
          status: 'read',
          type: 'text',
        },
        {
          id: '4',
          text: 'شكراً لك، سأرسل لك التقرير قريباً',
          sender: 'doctor',
          timestamp: new Date(2024, 0, 15, 14, 30),
          status: 'delivered',
          type: 'text',
        },
      ],
    },
    {
      id: '2',
      doctorName: 'Dr. Alexander Bennett',
      doctorAvatar: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      doctorSpecialty: 'Dermato-Genetics',
      lastMessage: 'موعدك غداً في الساعة 10 صباحاً',
      lastMessageTime: '1:15 PM',
      unreadCount: 0,
      isOnline: false,
      messages: [
        {
          id: '1',
          text: 'هل يمكنني تغيير موعد الغد؟',
          sender: 'user',
          timestamp: new Date(2024, 0, 15, 13, 10),
          status: 'read',
          type: 'text',
        },
        {
          id: '2',
          text: 'موعدك غداً في الساعة 10 صباحاً',
          sender: 'doctor',
          timestamp: new Date(2024, 0, 15, 13, 15),
          status: 'read',
          type: 'text',
        },
      ],
    },
    {
      id: '3',
      doctorName: 'Dr. Sophia Martinez',
      doctorAvatar: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      doctorSpecialty: 'Cosmetic Bioengineering',
      lastMessage: 'تم إرسال الوصفة الطبية',
      lastMessageTime: '11:45 AM',
      unreadCount: 1,
      isOnline: true,
      messages: [
        {
          id: '1',
          text: 'تم إرسال الوصفة الطبية',
          sender: 'doctor',
          timestamp: new Date(2024, 0, 15, 11, 45),
          status: 'delivered',
          type: 'text',
        },
      ],
    },
  ]);

  const availableDoctors = [
    {
      id: '4',
      name: 'Dr. Michael Davidson',
      avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      specialty: 'Solar Dermatology',
      isOnline: true,
    },
    {
      id: '5',
      name: 'Dr. Sarah Johnson',
      avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&dpr=1',
      specialty: 'Cardiologist',
      isOnline: false,
    },
  ];

  const filteredChats = chats.filter(chat =>
    chat.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.doctorSpecialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages]);

  const sendMessage = () => {
    if (!messageText.trim() || !selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent',
      type: 'text',
    };

    setChats(chats.map(chat => 
      chat.id === selectedChat.id 
        ? { 
            ...chat, 
            messages: [...chat.messages, newMessage],
            lastMessage: messageText,
            lastMessageTime: new Date().toLocaleTimeString('ar-SA', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
          }
        : chat
    ));

    setSelectedChat({
      ...selectedChat,
      messages: [...selectedChat.messages, newMessage],
    });

    setMessageText('');

    // Simulate doctor response
    setTimeout(() => {
      const doctorResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: 'شكراً لك على رسالتك، سأرد عليك قريباً',
        sender: 'doctor',
        timestamp: new Date(),
        status: 'delivered',
        type: 'text',
      };

      setChats(chats.map(chat => 
        chat.id === selectedChat.id 
          ? { 
              ...chat, 
              messages: [...chat.messages, newMessage, doctorResponse],
              lastMessage: doctorResponse.text,
              lastMessageTime: new Date().toLocaleTimeString('ar-SA', { 
                hour: '2-digit', 
                minute: '2-digit' 
              }),
            }
          : chat
      ));

      if (selectedChat.id === selectedChat.id) {
        setSelectedChat({
          ...selectedChat,
          messages: [...selectedChat.messages, newMessage, doctorResponse],
        });
      }
    }, 2000);
  };

  const startNewChat = (doctor: any) => {
    const newChat: Chat = {
      id: doctor.id,
      doctorName: doctor.name,
      doctorAvatar: doctor.avatar,
      doctorSpecialty: doctor.specialty,
      lastMessage: '',
      lastMessageTime: '',
      unreadCount: 0,
      isOnline: doctor.isOnline,
      messages: [],
    };

    setChats([newChat, ...chats]);
    setSelectedChat(newChat);
    setShowNewChatDialog(false);
  };

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Check size={16} color="#9CA3AF" />;
      case 'delivered':
        return <CheckCheck size={16} color="#9CA3AF" />;
      case 'read':
        return <CheckCheck size={16} color="#3B82F6" />;
      default:
        return <Clock size={16} color="#9CA3AF" />;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ar-SA', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (selectedChat) {
    // Chat View
    return (
      <Box sx={{ 
        background: 'linear-gradient(180deg, #E8F2FF 0%, #F8FAFF 50%, #FFFFFF 100%)',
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
            color: '#1F2937',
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
              src={selectedChat.doctorAvatar} 
              sx={{ width: 40, height: 40, mr: 2 }}
            />
            
            <Box flex={1}>
              <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                {selectedChat.doctorName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {selectedChat.isOnline ? 'متصل الآن' : 'آخر ظهور منذ ساعة'}
              </Typography>
            </Box>
            
            <Box display="flex" gap={1}>
              <IconButton sx={{ color: '#3B82F6' }}>
                <Phone size={20} />
              </IconButton>
              <IconButton sx={{ color: '#3B82F6' }}>
                <Video size={20} />
              </IconButton>
              <IconButton sx={{ color: '#3B82F6' }}>
                <Info size={20} />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Messages Area */}
        <Box 
          flex={1} 
          sx={{ 
            overflowY: 'auto',
            p: 2,
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f0f0f0" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        >
          {selectedChat.messages.map((message, index) => (
            <Box
              key={message.id}
              display="flex"
              justifyContent={message.sender === 'user' ? 'flex-end' : 'flex-start'}
              mb={1}
            >
              <Box
                sx={{
                  maxWidth: '75%',
                  backgroundColor: message.sender === 'user' ? '#3B82F6' : 'white',
                  color: message.sender === 'user' ? 'white' : '#1F2937',
                  borderRadius: 4,
                  p: 2,
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                  position: 'relative',
                  '&::before': message.sender === 'user' ? {
                    content: '""',
                    position: 'absolute',
                    right: -8,
                    bottom: 8,
                    width: 0,
                    height: 0,
                    borderLeft: '8px solid #3B82F6',
                    borderTop: '8px solid transparent',
                  } : {
                    content: '""',
                    position: 'absolute',
                    left: -8,
                    bottom: 8,
                    width: 0,
                    height: 0,
                    borderRight: '8px solid white',
                    borderTop: '8px solid transparent',
                  }
                }}
              >
                <Typography variant="body2" sx={{ mb: 0.5 }}>
                  {message.text}
                </Typography>
                
                <Box display="flex" justifyContent="flex-end" alignItems="center" gap={0.5}>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      fontSize: '0.7rem',
                      opacity: 0.7,
                      color: message.sender === 'user' ? 'white' : 'text.secondary',
                    }}
                  >
                    {formatTime(message.timestamp)}
                  </Typography>
                  {message.sender === 'user' && getMessageStatusIcon(message.status)}
                </Box>
              </Box>
            </Box>
          ))}
          <div ref={messagesEndRef} />
        </Box>

        {/* Message Input */}
        <Box 
          sx={{ 
            p: 2, 
            backgroundColor: 'white',
            borderTop: '1px solid rgba(0, 0, 0, 0.08)',
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton sx={{ color: '#6B7280' }}>
              <Paperclip size={20} />
            </IconButton>
            
            <TextField
              fullWidth
              placeholder="اكتب رسالة..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 6,
                  backgroundColor: '#F9FAFB',
                  '& fieldset': { border: 'none' },
                },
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
            
            <IconButton 
              onClick={sendMessage}
              disabled={!messageText.trim()}
              sx={{ 
                backgroundColor: '#3B82F6',
                color: 'white',
                '&:hover': { backgroundColor: '#2563EB' },
                '&:disabled': { backgroundColor: '#E5E7EB', color: '#9CA3AF' }
              }}
            >
              <Send size={20} />
            </IconButton>
          </Box>
        </Box>
      </Box>
    );
  }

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
            المحادثات
          </Typography>
          
          <IconButton sx={{ color: '#3B82F6' }}>
            <MoreVertical size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="ابحث في المحادثات..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ 
            mb: 3,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'rgba(139, 92, 246, 0.08)',
              borderRadius: 4,
              border: '1px solid rgba(139, 92, 246, 0.2)',
              height: 56,
              '& fieldset': { border: 'none' },
            }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={20} color="#8B5CF6" />
              </InputAdornment>
            ),
          }}
        />

        {/* Chat List */}
        <List sx={{ backgroundColor: 'white', borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
          {filteredChats.map((chat, index) => (
            <React.Fragment key={chat.id}>
              <ListItem 
                button 
                onClick={() => setSelectedChat(chat)}
                sx={{ 
                  py: 2,
                  '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.05)' }
                }}
              >
                <ListItemAvatar>
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={
                      chat.isOnline ? (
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
                    <Avatar 
                      src={chat.doctorAvatar} 
                      sx={{ width: 56, height: 56 }}
                    />
                  </Badge>
                </ListItemAvatar>
                
                <ListItemText 
                  primary={
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle1" fontWeight={600}>
                        {chat.doctorName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {chat.lastMessageTime}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {chat.doctorSpecialty}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          mt: 0.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {chat.lastMessage}
                      </Typography>
                    </Box>
                  }
                />
                
                <ListItemSecondaryAction>
                  {chat.unreadCount > 0 && (
                    <Badge 
                      badgeContent={chat.unreadCount} 
                      color="primary"
                      sx={{
                        '& .MuiBadge-badge': {
                          backgroundColor: '#3B82F6',
                          color: 'white',
                          fontSize: '0.75rem',
                          minWidth: 20,
                          height: 20,
                        }
                      }}
                    />
                  )}
                </ListItemSecondaryAction>
              </ListItem>
              {index < filteredChats.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>

        {/* Empty State */}
        {filteredChats.length === 0 && (
          <Card sx={{ textAlign: 'center', py: 6, borderRadius: 4, mt: 4 }}>
            <MessageCircle size={48} color="#9CA3AF" />
            <Typography variant="h6" color="text.secondary" mt={2} mb={1}>
              {searchQuery ? 'لا توجد محادثات مطابقة' : 'لا توجد محادثات بعد'}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              {searchQuery ? 'جرب البحث بكلمات أخرى' : 'ابدأ محادثة جديدة مع طبيب'}
            </Typography>
            {!searchQuery && (
              <Button 
                variant="contained" 
                onClick={() => setShowNewChatDialog(true)}
                sx={{ borderRadius: 2 }}
              >
                محادثة جديدة
              </Button>
            )}
          </Card>
        )}

        {/* Floating Action Button */}
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 20,
            backgroundColor: '#3B82F6',
            '&:hover': { backgroundColor: '#2563EB' }
          }}
          onClick={() => setShowNewChatDialog(true)}
        >
          <Plus size={24} />
        </Fab>

        {/* New Chat Dialog */}
        <Dialog 
          open={showNewChatDialog} 
          onClose={() => setShowNewChatDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              محادثة جديدة
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              اختر طبيباً لبدء محادثة جديدة
            </Typography>
            <List>
              {availableDoctors.map((doctor) => (
                <ListItem 
                  key={doctor.id}
                  button
                  onClick={() => startNewChat(doctor)}
                  sx={{ borderRadius: 2, mb: 1 }}
                >
                  <ListItemAvatar>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      badgeContent={
                        doctor.isOnline ? (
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
                      <Avatar src={doctor.avatar} />
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText 
                    primary={doctor.name}
                    secondary={doctor.specialty}
                  />
                  <Chip
                    label={doctor.isOnline ? 'متصل' : 'غير متصل'}
                    size="small"
                    color={doctor.isOnline ? 'success' : 'default'}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowNewChatDialog(false)}>
              إلغاء
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};