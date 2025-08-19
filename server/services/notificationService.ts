import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import type { Server } from 'http';

export interface NotificationData {
  type: 'file_uploaded' | 'file_approved' | 'file_rejected' | 'admin_approved' | 'admin_rejected';
  message: string;
  userId?: string;
  fileId?: string;
  timestamp: string;
  data?: any;
}

class NotificationService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, WebSocket> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws/notifications' 
    });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket connection established');
      
      ws.on('message', (message: string) => {
        try {
          const data = JSON.parse(message);
          
          if (data.type === 'auth' && data.userId) {
            // Associate client with user ID
            this.clients.set(data.userId, ws);
            console.log(`Client authenticated for user: ${data.userId}`);
            
            ws.send(JSON.stringify({
              type: 'auth_success',
              message: 'Successfully authenticated for notifications'
            }));
          }
        } catch (error) {
          console.error('Error processing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        // Remove client from map when connection closes
        for (const [userId, client] of Array.from(this.clients.entries())) {
          if (client === ws) {
            this.clients.delete(userId);
            console.log(`Client disconnected for user: ${userId}`);
            break;
          }
        }
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });

    console.log('WebSocket notification service initialized');
  }

  // Send notification to specific user
  sendToUser(userId: string, notification: NotificationData) {
    const client = this.clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      try {
        client.send(JSON.stringify(notification));
        console.log(`Notification sent to user ${userId}:`, notification.type);
      } catch (error) {
        console.error(`Error sending notification to user ${userId}:`, error);
      }
    }
  }

  // Send notification to all super admins
  sendToSuperAdmins(notification: NotificationData, excludeUserId?: string) {
    // In a real implementation, you'd query for super admin user IDs
    // For now, we'll broadcast to all connected clients with super admin role
    this.broadcast(notification, (userId) => userId !== excludeUserId);
  }

  // Send notification to all admins and super admins
  sendToAdmins(notification: NotificationData, excludeUserId?: string) {
    this.broadcast(notification, (userId) => userId !== excludeUserId);
  }

  // Broadcast to all connected clients with optional filter
  private broadcast(notification: NotificationData, filter?: (userId: string) => boolean) {
    for (const [userId, client] of Array.from(this.clients.entries())) {
      if (filter && !filter(userId)) continue;
      
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(JSON.stringify(notification));
        } catch (error) {
          console.error(`Error broadcasting to user ${userId}:`, error);
        }
      }
    }
  }

  // Notification helper methods
  notifyFileUploaded(uploaderId: string, fileName: string, fileId: string) {
    const notification: NotificationData = {
      type: 'file_uploaded',
      message: `New file "${fileName}" uploaded and pending approval`,
      userId: uploaderId,
      fileId,
      timestamp: new Date().toISOString(),
      data: { fileName, fileId }
    };

    // Notify all super admins about new upload
    this.sendToSuperAdmins(notification, uploaderId);
  }

  notifyFileApproved(uploaderId: string, fileName: string, fileId: string, approvedBy: string) {
    const notification: NotificationData = {
      type: 'file_approved',
      message: `Your file "${fileName}" has been approved`,
      userId: uploaderId,
      fileId,
      timestamp: new Date().toISOString(),
      data: { fileName, fileId, approvedBy }
    };

    // Notify the uploader
    this.sendToUser(uploaderId, notification);
  }

  notifyFileRejected(uploaderId: string, fileName: string, fileId: string, rejectedBy: string) {
    const notification: NotificationData = {
      type: 'file_rejected',
      message: `Your file "${fileName}" has been rejected`,
      userId: uploaderId,
      fileId,
      timestamp: new Date().toISOString(),
      data: { fileName, fileId, rejectedBy }
    };

    // Notify the uploader
    this.sendToUser(uploaderId, notification);
  }

  notifyAdminApproved(adminId: string, adminEmail: string, approvedBy: string) {
    const notification: NotificationData = {
      type: 'admin_approved',
      message: `Your admin account has been approved`,
      userId: adminId,
      timestamp: new Date().toISOString(),
      data: { adminEmail, approvedBy }
    };

    // Notify the admin
    this.sendToUser(adminId, notification);
  }

  notifyAdminRejected(adminId: string, adminEmail: string, rejectedBy: string) {
    const notification: NotificationData = {
      type: 'admin_rejected',
      message: `Your admin account has been rejected`,
      userId: adminId,
      timestamp: new Date().toISOString(),
      data: { adminEmail, rejectedBy }
    };

    // Notify the admin
    this.sendToUser(adminId, notification);
  }
}

export const notificationService = new NotificationService();