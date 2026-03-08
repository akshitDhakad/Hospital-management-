import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ChatService } from './chat.service';

@ApiTags('Chat')
@Controller('chat')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('users')
  @ApiOperation({ summary: 'List users for starting direct chat' })
  getUsers(@CurrentUser() user: { sub: string }) {
    return this.chatService.getUsersForChat(user.sub);
  }

  @Get('rooms')
  @ApiOperation({ summary: 'List chat rooms for current user' })
  getRooms(@CurrentUser() user: { sub: string }) {
    return this.chatService.getRoomsForUser(user.sub);
  }

  @Get('rooms/direct/:otherUserId')
  @ApiOperation({ summary: 'Get or create direct room with another user' })
  getOrCreateDirect(@CurrentUser() user: { sub: string }, @Param('otherUserId') otherUserId: string) {
    return this.chatService.getOrCreateDirectRoom(user.sub, otherUserId);
  }

  @Post('rooms/group')
  @ApiOperation({ summary: 'Create group room' })
  createGroup(
    @CurrentUser() user: { sub: string },
    @Body() body: { name: string; memberIds: string[] },
  ) {
    return this.chatService.createGroupRoom(user.sub, body.name, body.memberIds ?? []);
  }

  @Get('rooms/:roomId')
  @ApiOperation({ summary: 'Get room by id' })
  getRoom(@CurrentUser() user: { sub: string }, @Param('roomId') roomId: string) {
    return this.chatService.getRoomById(roomId, user.sub);
  }

  @Get('rooms/:roomId/messages')
  @ApiOperation({ summary: 'Get messages for room (paginated)' })
  getMessages(
    @CurrentUser() user: { sub: string },
    @Param('roomId') roomId: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.chatService.getMessages(roomId, user.sub, limitNum, before);
  }

  @Post('rooms/:roomId/read')
  @ApiOperation({ summary: 'Mark room as read' })
  markRead(@CurrentUser() user: { sub: string }, @Param('roomId') roomId: string) {
    return this.chatService.markRoomRead(roomId, user.sub);
  }
}
