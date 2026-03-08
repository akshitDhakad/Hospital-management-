import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  /** Get or create a direct room between two users. */
  async getOrCreateDirectRoom(userId: string, otherUserId: string) {
    if (userId === otherUserId) {
      throw new ForbiddenException('Cannot create direct chat with yourself');
    }
    const myMembers = await this.prisma.chatMember.findMany({
      where: { userId },
      include: { room: true },
    });
    for (const m of myMembers) {
      if (m.room.type !== 'DIRECT') continue;
      const count = await this.prisma.chatMember.count({ where: { roomId: m.roomId } });
      if (count !== 2) continue;
      const other = await this.prisma.chatMember.findUnique({
        where: { roomId_userId: { roomId: m.roomId, userId: otherUserId } },
      });
      if (other) return this.getRoomById(m.roomId, userId);
    }

    const room = await this.prisma.chatRoom.create({
      data: {
        type: 'DIRECT',
        members: {
          create: [{ userId }, { userId: otherUserId }],
        },
      },
    });
    return this.getRoomById(room.id, userId);
  }

  /** Create a group room. */
  async createGroupRoom(userId: string, name: string, memberIds: string[]) {
    const uniqueIds = Array.from(new Set([userId, ...memberIds]));
    const room = await this.prisma.chatRoom.create({
      data: {
        type: 'GROUP',
        name,
        members: {
          create: uniqueIds.map((uid) => ({ userId: uid })),
        },
      },
    });
    return this.getRoomById(room.id, userId);
  }

  /** Get room by id; ensure user is a member. */
  async getRoomById(roomId: string, userId: string) {
    const member = await this.prisma.chatMember.findUnique({
      where: { roomId_userId: { roomId, userId } },
      include: {
        room: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    staff: { select: { firstName: true, lastName: true } },
                  },
                },
              },
            },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
              include: {
                room: { select: { id: true } },
              },
            },
          },
        },
      },
    });
    if (!member) throw new NotFoundException('Room not found');
    return this.toRoomDto(member.room, userId);
  }

  /** List rooms for user with last message and unread count. */
  async getRoomsForUser(userId: string) {
    const members = await this.prisma.chatMember.findMany({
      where: { userId },
      include: {
        room: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    staff: { select: { firstName: true, lastName: true } },
                  },
                },
              },
            },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });
    const withUnread = await Promise.all(
      members.map(async (m) => {
        const room = m.room;
        const unread = await this.getUnreadCount(room.id, userId);
        return this.toRoomDto(room, userId, unread);
      })
    );
    withUnread.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return withUnread;
  }

  /** Get messages for a room (paginated) with readBy for each message. */
  async getMessages(roomId: string, userId: string, limit = 50, before?: string) {
    await this.ensureMember(roomId, userId);
    const cursor = before ? { id: before } : undefined;
    const messages = await this.prisma.chatMessage.findMany({
      take: limit,
      ...(cursor && { cursor, skip: 1 }),
      where: { roomId },
      orderBy: { createdAt: 'desc' },
    });
    const members = await this.prisma.chatMember.findMany({
      where: { roomId },
      select: { userId: true, lastReadAt: true },
    });
    const users = await this.getUserMap(messages.map((m) => m.senderId));
    const reversed = messages.reverse();
    const readByMap = new Map<string, string[]>();
    for (const msg of reversed) {
      const readBy = members
        .filter((m) => m.userId !== msg.senderId && m.lastReadAt && m.lastReadAt >= msg.createdAt)
        .map((m) => m.userId);
      readByMap.set(msg.id, readBy);
    }
    return reversed.map((m) => this.toMessageDto(m, users.get(m.senderId), readByMap.get(m.id) ?? []));
  }

  /** Persist a message and return it with sender info for broadcast. */
  async addMessage(
    roomId: string,
    senderId: string,
    content: string,
    type = 'text',
    file?: { fileUrl: string; fileName?: string; fileSize?: number },
  ) {
    await this.ensureMember(roomId, senderId);
    const message = await this.prisma.chatMessage.create({
      data: {
        roomId,
        senderId,
        content: content || (file ? file.fileName ?? 'Attachment' : ''),
        type,
        fileUrl: file?.fileUrl ?? null,
        fileName: file?.fileName ?? null,
        fileSize: file?.fileSize ?? null,
      },
    });
    await this.prisma.chatRoom.update({
      where: { id: roomId },
      data: { updatedAt: new Date() },
    });
    const sender = await this.getUserMap([senderId]).then((m) => m.get(senderId));
    return this.toMessageDto(message, sender, []);
  }

  /** List users for starting a direct chat (excluding current user). */
  async getUsersForChat(currentUserId: string) {
    const users = await this.prisma.user.findMany({
      where: { id: { not: currentUserId }, isActive: true },
      select: {
        id: true,
        email: true,
        staff: { select: { firstName: true, lastName: true } },
      },
    });
    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name:
        u.staff?.firstName && u.staff?.lastName
          ? `${u.staff.firstName} ${u.staff.lastName}`
          : u.email?.split('@')[0] ?? 'User',
    }));
  }

  /** Get room type for notification badge (GROUP vs DIRECT). */
  async getRoomType(roomId: string): Promise<'GROUP' | 'DIRECT'> {
    const room = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { type: true },
    });
    return room?.type === 'GROUP' ? 'GROUP' : 'DIRECT';
  }

  /** Get member userIds for a room (for notifications). */
  async getMemberIds(roomId: string) {
    const members = await this.prisma.chatMember.findMany({
      where: { roomId },
      select: { userId: true },
    });
    return members.map((m) => m.userId);
  }

  /** Mark messages as read up to now. */
  async markRoomRead(roomId: string, userId: string) {
    await this.prisma.chatMember.updateMany({
      where: { roomId, userId },
      data: { lastReadAt: new Date() },
    });
  }

  private async ensureMember(roomId: string, userId: string) {
    const m = await this.prisma.chatMember.findUnique({
      where: { roomId_userId: { roomId, userId } },
    });
    if (!m) throw new ForbiddenException('Not a member of this room');
  }

  private async getUnreadCount(roomId: string, userId: string): Promise<number> {
    const member = await this.prisma.chatMember.findUnique({
      where: { roomId_userId: { roomId, userId } },
      select: { lastReadAt: true },
    });
    if (!member) return 0;
    const since = member.lastReadAt ?? new Date(0);
    return this.prisma.chatMessage.count({
      where: { roomId, senderId: { not: userId }, createdAt: { gt: since } },
    });
  }

  private async getUserMap(userIds: string[]) {
    const uniq = Array.from(new Set(userIds));
    const users = await this.prisma.user.findMany({
      where: { id: { in: uniq } },
      select: {
        id: true,
        email: true,
        staff: { select: { firstName: true, lastName: true } },
      },
    });
    const map = new Map<string, { id: string; name: string; email: string }>();
    users.forEach((u) => {
      const name =
        u.staff?.firstName && u.staff?.lastName
          ? `${u.staff.firstName} ${u.staff.lastName}`
          : u.email?.split('@')[0] ?? 'User';
      map.set(u.id, { id: u.id, name, email: u.email });
    });
    return map;
  }

  private toRoomDto(
    room: any,
    currentUserId: string,
    unreadCount?: number
  ): {
    id: string;
    type: string;
    name: string | null;
    participants: { id: string; userId: string; name: string; email: string }[];
    lastMessage: any | null;
    unreadCount: number;
    updatedAt: string;
  } {
    const participants = room.members
      ?.map((m: any) => ({
        id: m.id,
        userId: m.user?.id,
        name:
          m.user?.staff?.firstName && m.user?.staff?.lastName
            ? `${m.user.staff.firstName} ${m.user.staff.lastName}`
            : m.user?.email?.split('@')[0] ?? 'User',
        email: m.user?.email ?? '',
      }))
      .filter((p: any) => p.userId) ?? [];
    const lastMsg = room.messages?.[0];
    const name =
      room.type === 'GROUP'
        ? room.name
        : participants.find((p: any) => p.userId !== currentUserId)?.name ?? 'Private Chat';
    return {
      id: room.id,
      type: room.type,
      name: room.type === 'GROUP' ? room.name : name,
      participants,
      lastMessage: lastMsg
        ? {
            id: lastMsg.id,
            chatId: room.id,
            senderId: lastMsg.senderId,
            content: lastMsg.content,
            type: lastMsg.type,
            createdAt: lastMsg.createdAt.toISOString(),
            readBy: [],
          }
        : null,
      unreadCount: unreadCount ?? 0,
      updatedAt: room.updatedAt.toISOString(),
    };
  }

  private toMessageDto(
    message: any,
    sender?: { id: string; name: string; email: string },
    readBy: string[] = [],
  ) {
    return {
      id: message.id,
      chatId: message.roomId,
      senderId: message.senderId,
      content: message.content,
      type: message.type,
      fileUrl: message.fileUrl ?? undefined,
      fileName: message.fileName ?? undefined,
      fileSize: message.fileSize ?? undefined,
      createdAt: message.createdAt.toISOString(),
      readBy: readBy ?? [],
      sender: sender ? { id: sender.id, name: sender.name, email: sender.email } : undefined,
    };
  }
}
