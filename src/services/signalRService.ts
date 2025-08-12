import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  receiverId: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  messageType: 'text' | 'image' | 'file';
  patientId?: string;
  doctorId?: string;
}

export interface ChatNotification {
  id: string;
  title: string;
  body: string;
  data?: any;
  timestamp: Date;
}

class SignalRService {
  private connection: HubConnection | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 2000;

  // Event handlers
  private onMessageReceived: ((message: ChatMessage) => void) | null = null;
  private onMessageStatusChanged: ((messageId: string, status: string) => void) | null = null;
  private onUserOnlineStatusChanged: ((userId: string, isOnline: boolean) => void) | null = null;
  private onTypingStatusChanged: ((userId: string, isTyping: boolean) => void) | null = null;
  private onNotificationReceived: ((notification: ChatNotification) => void) | null = null;

  // Connection management
  async connect(userId: string, token: string): Promise<void> {
    if (this.connection?.state === 'Connected' || this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    try {
      this.connection = new HubConnectionBuilder()
        .withUrl(`${import.meta.env.VITE_API_URL || 'http://localhost:5273'}/chathub?access_token=${token}`)
        .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
        .configureLogging(LogLevel.Information)
        .build();

      // Set up event handlers
      this.setupEventHandlers();

      // Start connection
      await this.connection.start();
      console.log('SignalR Connected');

      // Join user to their personal group
      await this.connection.invoke('JoinUserGroup', userId);
      
      this.reconnectAttempts = 0;
      this.isConnecting = false;

    } catch (error) {
      console.error('SignalR Connection Error:', error);
      this.isConnecting = false;
      this.handleReconnect(userId, token);
    }
  }

  private setupEventHandlers(): void {
    if (!this.connection) return;

    // Message received
    this.connection.on('ReceiveMessage', (raw: any) => {
      // Normalize payload coming from backend
      const normalized: ChatMessage = {
        id: raw.id,
        text: raw.text,
        senderId: raw.senderId || raw.patientId, // fallback for older payloads
        receiverId: raw.receiverId || raw.doctorId, // fallback
        timestamp: raw.timestamp ? new Date(raw.timestamp) : new Date(),
        status: (raw.status || 'sent') as 'sent' | 'delivered' | 'read',
        messageType: (raw.messageType || 'text') as 'text' | 'image' | 'file',
        patientId: raw.patientId,
        doctorId: raw.doctorId,
      };
      console.log('Message received:', normalized);
      this.onMessageReceived?.(normalized);
      this.showNotification(normalized);
    });

    // Message status changed
    this.connection.on('MessageStatusChanged', (messageId: string, status: string) => {
      console.log('Message status changed:', messageId, status);
      this.onMessageStatusChanged?.(messageId, status);
    });

    // User online status changed
    this.connection.on('UserOnlineStatusChanged', (userId: string, isOnline: boolean) => {
      console.log('User status changed:', userId, isOnline);
      this.onUserOnlineStatusChanged?.(userId, isOnline);
    });

    // Typing status changed
    this.connection.on('TypingStatusChanged', (userId: string, isTyping: boolean) => {
      console.log('Typing status changed:', userId, isTyping);
      this.onTypingStatusChanged?.(userId, isTyping);
    });

    // Notification received
    this.connection.on('ReceiveNotification', (notification: ChatNotification) => {
      console.log('Notification received:', notification);
      this.onNotificationReceived?.(notification);
    });

    // Connection events
    this.connection.onclose((error) => {
      console.log('SignalR Connection Closed:', error);
      this.handleReconnect();
    });

    this.connection.onreconnecting((error) => {
      console.log('SignalR Reconnecting:', error);
    });

    this.connection.onreconnected((connectionId) => {
      console.log('SignalR Reconnected:', connectionId);
    });
  }

  private async handleReconnect(userId?: string, token?: string): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Reconnection attempt ${this.reconnectAttempts}`);

    setTimeout(async () => {
      if (userId && token) {
        await this.connect(userId, token);
      }
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  // Public methods
  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }

  async sendMessage(message: Omit<ChatMessage, 'id' | 'timestamp' | 'status'>): Promise<void> {
    if (this.connection?.state === 'Connected') {
      await this.connection.invoke('SendMessage', message);
    } else {
      throw new Error('Connection not established');
    }
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    if (this.connection?.state === 'Connected') {
      await this.connection.invoke('MarkMessageAsRead', messageId);
    }
  }

  async sendTypingStatus(receiverId: string, isTyping: boolean): Promise<void> {
    if (this.connection?.state === 'Connected') {
      await this.connection.invoke('SendTypingStatus', receiverId, isTyping);
    }
  }

  // Event handler setters
  setOnMessageReceived(handler: (message: ChatMessage) => void): void {
    this.onMessageReceived = handler;
  }

  setOnMessageStatusChanged(handler: (messageId: string, status: string) => void): void {
    this.onMessageStatusChanged = handler;
  }

  setOnUserOnlineStatusChanged(handler: (userId: string, isOnline: boolean) => void): void {
    this.onUserOnlineStatusChanged = handler;
  }

  setOnTypingStatusChanged(handler: (userId: string, isTyping: boolean) => void): void {
    this.onTypingStatusChanged = handler;
  }

  setOnNotificationReceived(handler: (notification: ChatNotification) => void): void {
    this.onNotificationReceived = handler;
  }

  // Notification handling
  private async showNotification(message: ChatMessage): Promise<void> {
    if (!('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'granted') {
      new Notification('New Message', {
        body: message.text,
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        tag: 'chat-message',
        data: message,
      });
    } else if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        this.showNotification(message);
      }
    }
  }

  // Connection status
  isConnected(): boolean {
    return this.connection?.state === 'Connected';
  }

  getConnectionState(): string {
    return this.connection?.state || 'Disconnected';
  }
}

export const signalRService = new SignalRService();
