import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

/**
 * Real-time notifications and chat gateway.
 * Clients connect with auth: { userId }; server can emit 'notification' to user or broadcast.
 */
@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly userSockets = new Map<string, Set<string>>();

  handleConnection(client: any) {
    const userId = client.handshake?.auth?.userId;
    if (userId) {
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);
      void client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: any) {
    const userId = client.handshake?.auth?.userId;
    if (userId) {
      const set = this.userSockets.get(userId);
      if (set) {
        set.delete(client.id);
        if (set.size === 0) this.userSockets.delete(userId);
      }
    }
  }

  /** Emit a notification to a specific user (or broadcast if userId not provided). */
  emitToUser(userId: string, event: string, payload: unknown) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  /** Broadcast to all connected clients. */
  broadcast(event: string, payload: unknown) {
    this.server.emit(event, payload);
  }

  /** Send a real-time notification payload to a user. */
  sendNotification(
    userId: string,
    notification: {
      id: string;
      type: string;
      title: string;
      message: string;
      link?: string;
      metadata?: Record<string, unknown>;
    },
  ) {
    this.emitToUser(userId, 'notification', {
      ...notification,
      createdAt: new Date().toISOString(),
    });
  }
}
