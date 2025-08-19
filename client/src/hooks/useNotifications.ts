import { useState, useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Notification {
  id: string;
  type: 'file_uploaded' | 'file_approved' | 'file_rejected' | 'admin_approved' | 'admin_rejected';
  message: string;
  timestamp: string;
  read: boolean;
  data?: any;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!user?.id) return;

    // Create WebSocket connection
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/notifications`;
    
    console.log('Connecting to notification WebSocket:', wsUrl);
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Notification WebSocket connected');
      setIsConnected(true);
      
      // Authenticate with user ID
      ws.send(JSON.stringify({
        type: 'auth',
        userId: user.id
      }));
    };

    ws.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data);
        console.log('Received notification:', notification);

        if (notification.type === 'auth_success') {
          console.log('Notification authentication successful');
          return;
        }

        // Create notification object
        const newNotification: Notification = {
          id: Date.now().toString(),
          type: notification.type,
          message: notification.message,
          timestamp: notification.timestamp,
          read: false,
          data: notification.data
        };

        // Add to notifications list
        setNotifications(prev => [newNotification, ...prev]);

        // Show toast notification
        const toastTitle = getNotificationTitle(notification.type);
        toast({
          title: toastTitle,
          description: notification.message,
          variant: notification.type.includes('rejected') ? 'destructive' : 'default',
        });

      } catch (error) {
        console.error('Error parsing notification:', error);
      }
    };

    ws.onclose = () => {
      console.log('Notification WebSocket disconnected');
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('Notification WebSocket error:', error);
      setIsConnected(false);
    };

    // Cleanup on unmount
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [user?.id, toast]);

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const clearNotification = (notificationId: string) => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    notifications,
    unreadCount,
    isConnected,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAllNotifications
  };
}

function getNotificationTitle(type: string): string {
  switch (type) {
    case 'file_uploaded':
      return 'New File Upload';
    case 'file_approved':
      return 'File Approved';
    case 'file_rejected':
      return 'File Rejected';
    case 'admin_approved':
      return 'Admin Account Approved';
    case 'admin_rejected':
      return 'Admin Account Rejected';
    default:
      return 'Notification';
  }
}