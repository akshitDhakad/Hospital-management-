import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ChatService } from './chat.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

const ROOM_PREFIX = 'room:';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/',
})
export class ChatGateway {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  @SubscribeMessage('joinChat')
  handleJoinChat(client: any, roomId: string) {
    if (roomId && typeof roomId === 'string') {
      client.join(ROOM_PREFIX + roomId);
    }
  }

  @SubscribeMessage('leaveChat')
  handleLeaveChat(client: any, roomId: string) {
    if (roomId && typeof roomId === 'string') {
      client.leave(ROOM_PREFIX + roomId);
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    client: any,
    payload: {
      chatId: string;
      content: string;
      type?: string;
      fileUrl?: string;
      fileName?: string;
      fileSize?: number;
    },
  ) {
    const userId = client.handshake?.auth?.userId as string | undefined;
    if (!userId || !payload?.chatId) {
      return;
    }
    const content = String(payload?.content ?? '').trim();
    const type = (payload.type === 'file' || payload.type === 'image' ? payload.type : 'text') as 'text' | 'file' | 'image';
    const hasFile = type !== 'text' && payload.fileUrl;
    if (!content && !hasFile) {
      return;
    }
    try {
      const file =
        hasFile && payload.fileUrl
          ? {
              fileUrl: payload.fileUrl,
              fileName: payload.fileName,
              fileSize: payload.fileSize,
            }
          : undefined;
      const message = await this.chatService.addMessage(
        payload.chatId,
        userId,
        content || (file?.fileName ?? 'Attachment'),
        type,
        file,
      );
      this.server.to(ROOM_PREFIX + payload.chatId).emit('message', message);

      const [memberIds, roomType] = await Promise.all([
        this.chatService.getMemberIds(payload.chatId),
        this.chatService.getRoomType(payload.chatId),
      ]);
      const senderName = message.sender?.name ?? 'Someone';
      const preview = String(payload.content).slice(0, 80);
      const link = `/chat?room=${payload.chatId}`;
      memberIds.forEach((memberId) => {
        if (memberId !== userId) {
          this.notificationsGateway.sendNotification(memberId, {
            id: `chat-${message.id}-${memberId}`,
            type: 'chat_message',
            title: `New message from ${senderName}`,
            message: preview,
            link,
            metadata: { roomType },
          });
        }
      });
    } catch {
      // Validation or permission error; client can show retry
    }
  }
}
