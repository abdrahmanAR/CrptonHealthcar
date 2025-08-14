import { create } from 'zustand';
import { signalRService, type ChatMessage, type ChatNotification } from '../services/signalRService';
import { apiService } from '../services/api';
import { useAuthStore } from './authStore';

export interface Message {
  id: string;
  text: string;
  patientId: string;
  doctorId: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  messageType: 'text' | 'image' | 'file';
}

export interface ChatContact {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isOnline: boolean;
  isDoctor: boolean;
  specialty?: string;
  isTyping?: boolean;
}

interface MessageStore {
  // State
  contacts: ChatContact[];
  messages: Record<string, Message[]>;
  selectedChat: string | null;
  loading: boolean;
  error: string | null;
  notifications: ChatNotification[];
  connectionStatus: 'connected' | 'disconnected' | 'connecting' | 'reconnecting';
  typingUsers: Set<string>;

  // Actions
  setSelectedChat: (chatId: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Chat management
  loadUserChats: () => Promise<void>;
  loadChatMessages: (patientId: string, doctorId: string) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  markAsRead: (patientId: string, doctorId: string) => Promise<void>;
  
  // Real-time features
  initializeSignalR: () => Promise<void>;
  disconnectSignalR: () => Promise<void>;
  sendTypingStatus: (isTyping: boolean) => Promise<void>;
  
  // Notification management
  addNotification: (notification: ChatNotification) => void;
  removeNotification: (notificationId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
  
  // Message status updates
  updateMessageStatus: (messageId: string, status: 'sent' | 'delivered' | 'read') => void;
  updateUserOnlineStatus: (userId: string, isOnline: boolean) => void;
  updateTypingStatus: (userId: string, isTyping: boolean) => void;
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  // Initial state
  contacts: [],
  messages: {},
  selectedChat: null,
  loading: false,
  error: null,
  notifications: [],
  connectionStatus: 'disconnected',
  typingUsers: new Set(),

  // Basic actions
  setSelectedChat: (chatId) => set({ selectedChat: chatId }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // Chat management
  loadUserChats: async () => {
    const { setLoading, setError } = get();
    const { user } = useAuthStore.getState();
    setLoading(true);
    setError(null);

    try {
      if (!user?.id) {
        setError('User not authenticated');
        return;
      }
      const response = await apiService.getUserChats(user.id);
      const contacts: ChatContact[] = response.map((contact: any) => ({
        id: contact.id,
        name: contact.name,
        avatar: contact.avatar,
        lastMessage: contact.lastMessage || '',
        lastMessageTime: new Date(contact.lastMessageTime || Date.now()),
        unreadCount: contact.unreadCount || 0,
        isOnline: contact.isOnline || false,
        isDoctor: contact.isDoctor || false,
        specialty: contact.specialty,
        isTyping: false,
      }));

      set({ contacts });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load chats');
    } finally {
      setLoading(false);
    }
  },

  loadChatMessages: async (patientId: string, doctorId: string) => {
    const { setLoading, setError } = get();
    const chatId = `${patientId}-${doctorId}`;
    
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.getChatMessages(patientId, doctorId);
      const messages: Message[] = response.map((msg: any) => ({
        id: msg.id,
        text: msg.text,
        patientId: msg.patientId,
        doctorId: msg.doctorId,
        timestamp: new Date(msg.timestamp),
        status: (typeof msg.status === 'string' ? msg.status.toLowerCase() : msg.status === 3 ? 'read' : msg.status === 2 ? 'delivered' : 'sent') as 'sent' | 'delivered' | 'read',
        messageType: (typeof msg.type === 'string' ? msg.type.toLowerCase() : msg.type === 2 ? 'image' : msg.type === 3 ? 'file' : 'text') as 'text' | 'image' | 'file',
      }));

      set((state) => ({
        messages: {
          ...state.messages,
          [chatId]: messages,
        },
      }));
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  },

  sendMessage: async (text: string) => {
    const { selectedChat, setError, setLoading } = get();
    const { user } = useAuthStore.getState();

    //console.log('sendMessage called with:', { text, selectedChat, userId: user?.id });

    if (!selectedChat || !user?.id) {
      setError('No chat selected or user not authenticated');
      return;
    }

    setLoading(true);
    setError(null); // Clear any previous errors

    try {
      // Parse chat IDs
      const parts = selectedChat.split('-');
      //console.log('Selected chat parts:', parts);
      
      if (parts.length < 10) {
        throw new Error(`Invalid chat ID format: ${selectedChat}`);
      }
      
      const patientId = parts.slice(0, 5).join('-');
      const doctorId = parts.slice(5, 10).join('-');
      
      //console.log('Parsed IDs:', { patientId, doctorId });

      // Create message object
      const messageData = {
        text,
        senderId: user.id,
        receiverId: user.id === patientId ? doctorId : patientId,
        messageType: 'text' as const,
      };

      // Send via API first (this will save to database and return the message with ID)
      const response = await apiService.sendMessage({
        text,
        patientId,
        doctorId,
        type: 'text',
      });

      //console.log('SendMessage API response:', response);

      // Check if response has the expected structure
      const messageId = response?.data?.id || response?.id;
      if (!messageId) {
        console.error('Invalid response from server:', response);
        throw new Error('Invalid response from server: missing message ID');
      }

      // Add message to local state immediately (optimistic update)
      const newMessage: Message = {
        id: messageId,
        text,
        patientId,
        doctorId,
        timestamp: new Date(),
        status: 'sent',
        messageType: 'text',
      };

      // Check if message already exists to prevent duplicates
      set((state) => {
        const existingMessages = state.messages[selectedChat] || [];
        const messageExists = existingMessages.some(msg => 
          msg.id === newMessage.id || 
          (msg.text === newMessage.text && 
           Math.abs(new Date(msg.timestamp).getTime() - new Date(newMessage.timestamp).getTime()) < 1000)
        );
        
        if (messageExists) {
          //console.log('Message already exists, skipping duplicate:', newMessage.id);
          return state;
        }

        return {
          messages: {
            ...state.messages,
            [selectedChat]: [...existingMessages, newMessage],
          },
        };
      });

      // Then send via SignalR for real-time delivery to other users
      try {
        await signalRService.sendMessage(messageData);
      } catch (signalRError) {
        console.warn('SignalR failed, but message was saved:', signalRError);
        // Don't throw error here as the message was already saved
      }

    } catch (error: any) {
      console.error('Send message error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send message';
      setError(errorMessage);
      // Don't re-throw to prevent page reload
    } finally {
      setLoading(false);
    }
  },

  markAsRead: async (patientId: string, doctorId: string) => {
    try {
      await apiService.markAsRead(patientId, doctorId);
      
      // Update local state
      set((state) => ({
        messages: Object.keys(state.messages).reduce((acc, chatId) => {
          if (chatId === `${patientId}-${doctorId}`) {
            acc[chatId] = state.messages[chatId].map(msg => ({
              ...msg,
              status: 'read' as const,
            }));
          } else {
            acc[chatId] = state.messages[chatId];
          }
          return acc;
        }, {} as Record<string, Message[]>),
      }));
    } catch (error: any) {
      console.error('Failed to mark messages as read:', error);
    }
  },

  // Real-time features
  initializeSignalR: async () => {
    const { user, token } = useAuthStore.getState();
    if (!user?.id || !token) return;

    try {
      set({ connectionStatus: 'connecting' });

      // Set up event handlers
      signalRService.setOnMessageReceived((message: ChatMessage) => {
        // Normalize chatId using patientId-doctorId ordering; prefer explicit fields if provided
        const patientId = message.patientId || message.senderId;
        const doctorId = message.doctorId || message.receiverId;
        const chatId = `${patientId}-${doctorId}`;
        
        const newMessage: Message = {
          id: message.id,
          text: message.text,
          patientId: patientId,
          doctorId: doctorId,
          timestamp: message.timestamp instanceof Date ? message.timestamp : new Date(message.timestamp),
          status: (message.status || 'sent') as 'sent' | 'delivered' | 'read',
          messageType: (message.messageType || 'text') as 'text' | 'image' | 'file',
        };

        // Check if message already exists to prevent duplicates
        set((state) => {
          const existingMessages = state.messages[chatId] || [];
          const messageExists = existingMessages.some(msg => msg.id === message.id);
          
          if (messageExists) {
            //console.log('Message already exists, skipping duplicate:', message.id);
            return state;
          }

          return {
            messages: {
              ...state.messages,
              [chatId]: [...existingMessages, newMessage],
            },
          };
        });

        // Update contacts list
        get().loadUserChats();
      });

      signalRService.setOnMessageStatusChanged((messageId: string, status: string) => {
        set((state) => ({
          messages: Object.keys(state.messages).reduce((acc, chatId) => {
            acc[chatId] = state.messages[chatId].map(msg => 
              msg.id === messageId ? { ...msg, status: status as any } : msg
            );
            return acc;
          }, {} as Record<string, Message[]>),
        }));
      });

      signalRService.setOnUserOnlineStatusChanged((userId: string, isOnline: boolean) => {
        set((state) => ({
          contacts: state.contacts.map(contact => 
            contact.id === userId ? { ...contact, isOnline } : contact
          ),
        }));
      });

      signalRService.setOnTypingStatusChanged((userId: string, isTyping: boolean) => {
        set((state) => ({
          contacts: state.contacts.map(contact => 
            contact.id === userId ? { ...contact, isTyping } : contact
          ),
          typingUsers: isTyping 
            ? new Set([...state.typingUsers, userId])
            : new Set([...state.typingUsers].filter(id => id !== userId)),
        }));
      });

      signalRService.setOnNotificationReceived((notification: ChatNotification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
        }));
      });

      // Connect to SignalR
      await signalRService.connect(user.id, token);
      set({ connectionStatus: 'connected' });

    } catch (error) {
      console.error('Failed to initialize SignalR:', error);
      set({ connectionStatus: 'disconnected' });
    }
  },

  disconnectSignalR: async () => {
    await signalRService.disconnect();
    set({ connectionStatus: 'disconnected' });
  },

  sendTypingStatus: async (isTyping: boolean) => {
    const { selectedChat } = get();
    const { user } = useAuthStore.getState();

    if (!selectedChat || !user?.id) return;

    const parts = selectedChat.split('-');
    const patientId = parts.slice(0, 5).join('-');
    const doctorId = parts.slice(5, 10).join('-');
    const receiverId = user.id === patientId ? doctorId : patientId;

    try {
      await signalRService.sendTypingStatus(receiverId, isTyping);
    } catch (error) {
      console.error('Failed to send typing status:', error);
    }
  },

  // Notification management
  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
    }));
  },

  removeNotification: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.filter(n => n.id !== notificationId),
    }));
  },

  markNotificationAsRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  },

  // Message status updates
  updateMessageStatus: (messageId, status) => {
    set((state) => ({
      messages: Object.keys(state.messages).reduce((acc, chatId) => {
        acc[chatId] = state.messages[chatId].map(msg => 
          msg.id === messageId ? { ...msg, status } : msg
        );
        return acc;
      }, {} as Record<string, Message[]>),
    }));
  },

  updateUserOnlineStatus: (userId, isOnline) => {
    set((state) => ({
      contacts: state.contacts.map(contact => 
        contact.id === userId ? { ...contact, isOnline } : contact
      ),
    }));
  },

  updateTypingStatus: (userId, isTyping) => {
    set((state) => ({
      contacts: state.contacts.map(contact => 
        contact.id === userId ? { ...contact, isTyping } : contact
      ),
      typingUsers: isTyping 
        ? new Set([...state.typingUsers, userId])
        : new Set([...state.typingUsers].filter(id => id !== userId)),
    }));
  },
})); 