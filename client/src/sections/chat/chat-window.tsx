import type { ChatMessage } from 'src/types';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { fTime } from 'src/utils/format-time';

import { api } from 'src/services/api';
import { useAuth } from 'src/contexts/auth-context';
import { useSocket } from 'src/contexts/socket-context';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

type ChatWindowProps = {
  roomId: string;
  onRoomUpdated?: () => void;
};

export function ChatWindow({ roomId, onRoomUpdated }: ChatWindowProps) {
  const { user } = useAuth();
  const { sendMessage, joinChat, leaveChat, onMessage, offMessage, isConnected } = useSocket();
  const [room, setRoom] = useState<{ id: string; name: string | null; type: string } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadRoom = useCallback(async () => {
    if (!roomId) return;
    try {
      const data = await api.getChatRoom(roomId);
      setRoom({ id: data.id, name: data.name ?? null, type: data.type });
    } catch {
      setRoom(null);
    }
  }, [roomId]);

  const loadMessages = useCallback(async () => {
    if (!roomId) return;
    try {
      const list = await api.getChatMessages(roomId);
      setMessages(Array.isArray(list) ? list : []);
    } catch {
      setMessages([]);
    }
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;
    setLoading(true);
    Promise.all([loadRoom(), loadMessages()]).finally(() => setLoading(false));
    api.markChatRoomRead(roomId).catch(() => {});
  }, [roomId, loadRoom, loadMessages]);

  useEffect(() => {
    if (isConnected && roomId) {
      joinChat(roomId);
    }
    const handleMessage = (message: ChatMessage) => {
      if (message.chatId === roomId) {
        setMessages((prev) => [...prev, message]);
        onRoomUpdated?.();
      }
    };
    onMessage(handleMessage);
    return () => {
      offMessage(handleMessage);
      if (isConnected && roomId) leaveChat(roomId);
    };
  }, [roomId, isConnected, joinChat, leaveChat, onMessage, offMessage, onRoomUpdated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && isConnected && roomId) {
      sendMessage(roomId, input.trim());
      setInput('');
    }
  };

  if (loading || !room) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', p: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Loading...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ flex: 1 }}>
          {room.name ?? 'Chat'}
        </Typography>
        {!isConnected && (
          <Typography variant="caption" color="error">
            Connecting...
          </Typography>
        )}
      </Box>

      <Scrollbar sx={{ flex: 1, p: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {messages.map((message) => {
            const isOwn = message.senderId === user?.id;
            return (
              <Box
                key={message.id}
                sx={{
                  display: 'flex',
                  gap: 1,
                  justifyContent: isOwn ? 'flex-end' : 'flex-start',
                }}
              >
                {!isOwn && (
                  <Avatar sx={{ width: 32, height: 32 }} src={(message as any).sender?.avatar}>
                    {(message as any).sender?.name?.charAt(0) ?? '?'}
                  </Avatar>
                )}
                <Box
                  sx={{
                    maxWidth: '70%',
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: isOwn ? 'primary.main' : 'grey.100',
                    color: isOwn ? 'primary.contrastText' : 'text.primary',
                  }}
                >
                  {!isOwn && (message as any).sender?.name && (
                    <Typography
                      variant="caption"
                      sx={{ display: 'block', mb: 0.5, fontWeight: 'fontWeightSemiBold' }}
                    >
                      {(message as any).sender.name}
                    </Typography>
                  )}
                  <Typography variant="body2">{message.content}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.7 }}>
                    {fTime(message.createdAt)}
                  </Typography>
                </Box>
              </Box>
            );
          })}
          <div ref={messagesEndRef} />
        </Box>
      </Scrollbar>

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          disabled={!isConnected}
        />
        <IconButton color="primary" onClick={handleSend} disabled={!isConnected || !input.trim()}>
          <Iconify icon="mingcute:send-fill" />
        </IconButton>
      </Box>
    </Box>
  );
}
