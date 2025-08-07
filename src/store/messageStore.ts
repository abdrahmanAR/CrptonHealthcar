import { create } from 'zustand';
import { apiService } from '../services/api';
import { useAuthStore } from './authStore';

export interface Message {
  id: string;
  patientId: string;
  doctorId: string;
  text: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
  patientName?: string;
  doctorName?: string;
  patientAvatar?: string;
  doctorAvatar?: string;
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
}

interface MessageStore {
  // State
  messages: { [chatId: string]: Message[] };
  contacts: ChatContact[];
  selectedChat: string | null;
  loading: boolean;
  error: string | null;
  unreadCount: number;

  // Actions
  setSelectedChat: (chatId: string | null) => void;
  loadUserChats: () => Promise<void>;
  loadChatMessages: (patientId: string, doctorId: string) => Promise<void>;
  sendMessage: (text: string, type?: 'text' | 'image' | 'file', fileUrl?: string, fileName?: string) => Promise<void>;
  markAsRead: (patientId: string, doctorId: string) => Promise<void>;
  updateMessageStatus: (messageId: string, status: 'sent' | 'delivered' | 'read') => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  getUnreadCount: () => Promise<void>;
  addMessage: (message: Message) => void;
  clearError: () => void;
  clearMessages: () => void;
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  // Initial state
  messages: {},
  contacts: [],
  selectedChat: null,
  loading: false,
  error: null,
  unreadCount: 0,

  // Actions
  setSelectedChat: (chatId) => {
    set({ selectedChat: chatId });
  },

  loadUserChats: async () => {
    try {
      console.log('loadUserChats called with user ID:', useAuthStore.getState().user?.id);
      set({ loading: true, error: null });
      const { user } = useAuthStore.getState();
      
      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      const contacts = await apiService.getUserChats(user.id);
      
      // Transform the contacts to match our interface
      const transformedContacts: ChatContact[] = contacts.map((contact: any) => ({
        id: contact.id,
        name: contact.name,
        avatar: contact.avatar,
        lastMessage: contact.lastMessage,
        lastMessageTime: new Date(contact.lastMessageTime),
        unreadCount: contact.unreadCount,
        isOnline: contact.isOnline,
        isDoctor: contact.isDoctor,
        specialty: contact.specialty
      }));

      set({ contacts: transformedContacts, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load chats',
        loading: false 
      });
    }
  },

  loadChatMessages: async (patientId: string, doctorId: string) => {
    try {
      console.log('loadChatMessages called with patientId:', patientId, 'doctorId:', doctorId);
      console.log('loadChatMessages - patientId length:', patientId.length);
      console.log('loadChatMessages - doctorId length:', doctorId.length);
      set({ loading: true, error: null });
      
      const messages = await apiService.getChatMessages(patientId, doctorId);
      
      // Transform messages to match our interface
      const transformedMessages: Message[] = messages.map((msg: any) => ({
        id: msg.id,
        patientId: msg.patientId,
        doctorId: msg.doctorId,
        text: msg.text,
        timestamp: new Date(msg.timestamp),
        status: msg.status === 1 ? 'sent' : msg.status === 2 ? 'delivered' : 'read',
        type: msg.type === 1 ? 'text' : msg.type === 2 ? 'image' : 'file',
        fileUrl: msg.fileUrl,
        fileName: msg.fileName,
        patientName: msg.patientName,
        doctorName: msg.doctorName,
        patientAvatar: msg.patientAvatar,
        doctorAvatar: msg.doctorAvatar
      }));

      const chatId = `${patientId}-${doctorId}`; // Full GUIDs
      set(state => ({
        messages: { ...state.messages, [chatId]: transformedMessages },
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load messages',
        loading: false 
      });
    }
  },

  sendMessage: async (text: string, type: 'text' | 'image' | 'file' = 'text', fileUrl?: string, fileName?: string) => {
    try {
      set({ loading: true, error: null });
      const { user } = useAuthStore.getState();
      const { selectedChat } = get();
      
      if (!user?.id || !selectedChat) {
        throw new Error('User not authenticated or no chat selected');
      }

      // Parse selectedChat to get patientId and doctorId (full GUIDs)
      const parts = selectedChat.split('-');
      console.log('SendMessage - selectedChat parts:', parts);
      console.log('SendMessage - parts length:', parts.length);
      if (parts.length < 10) { // 5 parts for patient + 5 parts for doctor = 10 total
        throw new Error('Invalid chat ID format');
      }
      const patientId = parts.slice(0, 5).join('-');
      const doctorId = parts.slice(5, 10).join('-');
      console.log('SendMessage - patientId:', patientId);
      console.log('SendMessage - doctorId:', doctorId);
      
      const messageData = {
        patientId,
        doctorId,
        text,
        type,
        fileUrl,
        fileName
      };

      console.log('messageStore - sending message data:', messageData);
      const sentMessage = await apiService.sendMessage(messageData);
      
      // Transform the sent message
      const transformedMessage: Message = {
        id: sentMessage.id,
        patientId: sentMessage.patientId,
        doctorId: sentMessage.doctorId,
        text: sentMessage.text,
        timestamp: new Date(sentMessage.timestamp),
        status: sentMessage.status === 1 ? 'sent' : sentMessage.status === 2 ? 'delivered' : 'read',
        type: sentMessage.type === 1 ? 'text' : sentMessage.type === 2 ? 'image' : 'file',
        fileUrl: sentMessage.fileUrl,
        fileName: sentMessage.fileName,
        patientName: sentMessage.patientName,
        doctorName: sentMessage.doctorName,
        patientAvatar: sentMessage.patientAvatar,
        doctorAvatar: sentMessage.doctorAvatar
      };

      // Add message to the current chat
      set(state => ({
        messages: {
          ...state.messages,
          [selectedChat]: [...(state.messages[selectedChat] || []), transformedMessage]
        },
        loading: false
      }));

      // Update the contact's last message
      set(state => ({
        contacts: state.contacts.map(contact => 
          contact.id === doctorId || contact.id === patientId
            ? { ...contact, lastMessage: text, lastMessageTime: new Date() }
            : contact
        )
      }));

    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to send message',
        loading: false 
      });
    }
  },

  markAsRead: async (patientId: string, doctorId: string) => {
    try {
      console.log('markAsRead called with patientId:', patientId, 'doctorId:', doctorId);
      console.log('markAsRead - patientId length:', patientId.length);
      console.log('markAsRead - doctorId length:', doctorId.length);
      await apiService.markAsRead(patientId, doctorId);
      
      // Update message statuses in the store
      const chatId = `${patientId}-${doctorId}`; // Full GUIDs
      set(state => ({
        messages: {
          ...state.messages,
          [chatId]: state.messages[chatId]?.map(msg => ({
            ...msg,
            status: 'read' as const
          })) || []
        }
      }));

      // Update unread count in contacts
      set(state => ({
        contacts: state.contacts.map(contact => 
          contact.id === doctorId || contact.id === patientId
            ? { ...contact, unreadCount: 0 }
            : contact
        )
      }));

    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to mark messages as read'
      });
    }
  },

  updateMessageStatus: async (messageId: string, status: 'sent' | 'delivered' | 'read') => {
    try {
      await apiService.updateMessageStatus(messageId, status);
      
      // Update message status in the store
      set(state => ({
        messages: Object.fromEntries(
          Object.entries(state.messages).map(([chatId, messages]) => [
            chatId,
            messages.map(msg => 
              msg.id === messageId ? { ...msg, status } : msg
            )
          ])
        )
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update message status'
      });
    }
  },

  deleteMessage: async (messageId: string) => {
    try {
      await apiService.deleteMessage(messageId);
      
      // Remove message from the store
      set(state => ({
        messages: Object.fromEntries(
          Object.entries(state.messages).map(([chatId, messages]) => [
            chatId,
            messages.filter(msg => msg.id !== messageId)
          ])
        )
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete message'
      });
    }
  },

  getUnreadCount: async () => {
    try {
      const { user } = useAuthStore.getState();
      
      if (!user?.id) {
        return;
      }

      const count = await apiService.getUnreadCount(user.id);
      set({ unreadCount: count });
    } catch (error) {
      console.error('Failed to get unread count:', error);
    }
  },

  addMessage: (message: Message) => {
    const chatId = `${message.patientId}-${message.doctorId}`;
    set(state => ({
      messages: {
        ...state.messages,
        [chatId]: [...(state.messages[chatId] || []), message]
      }
    }));
  },

  clearError: () => {
    set({ error: null });
  },

  clearMessages: () => {
    set({ messages: {}, contacts: [], selectedChat: null });
  }
})); 