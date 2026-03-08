import type { ChatMessage } from 'src/types';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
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

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

type ChatWindowProps = {
  roomId: string;
  onRoomUpdated?: () => void;
};

/** Single tick = sent, double tick = delivered, double tick blue = read */
function MessageStatusTicks({ message, isOwn }: { message: ChatMessage; isOwn: boolean }) {
  if (!isOwn) return null;
  const read = Array.isArray(message.readBy) && message.readBy.length > 0;
  const size = 14;
  return (
    <Tooltip title={read ? 'Read' : 'Sent'}>
      <Box component="span" sx={{ ml: 0.5, display: 'inline-flex', alignItems: 'center' }}>
        <Iconify
          icon="solar:check-read-bold"
          width={size}
          sx={read ? { color: 'primary.main' } : { color: 'grey.500', opacity: 0.9 }}
        />
        <Iconify
          icon="solar:check-read-bold"
          width={size}
          sx={
            read
              ? { color: 'primary.main', ml: -0.75 }
              : { color: 'grey.500', opacity: 0.9, ml: -0.75 }
          }
        />
      </Box>
    </Tooltip>
  );
}

export function ChatWindow({ roomId, onRoomUpdated }: ChatWindowProps) {
  const { user } = useAuth();
  const { sendMessage, joinChat, leaveChat, onMessage, offMessage, isConnected } = useSocket();
  const [room, setRoom] = useState<{ id: string; name: string | null; type: string } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
    const handleMessage = (msg: ChatMessage) => {
      if (msg.chatId === roomId) {
        setMessages((prev) => [...prev, msg]);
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

  const handleSend = useCallback(() => {
    if ((!input.trim() && !uploading) || !isConnected || !roomId) return;
    sendMessage(roomId, input.trim());
    setInput('');
  }, [input, uploading, isConnected, roomId, sendMessage]);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file || !roomId || !isConnected) return;
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`File must be under ${MAX_FILE_SIZE_MB}MB`);
        return;
      }
      setUploadError(null);
      setUploading(true);
      try {
        const { url, fileName, fileSize } = await api.uploadChatFile(file);
        const type = file.type.startsWith('image/') ? 'image' : 'file';
        sendMessage(roomId, fileName || 'Attachment', type, { fileUrl: url, fileName, fileSize });
      } catch (err) {
        setUploadError((err as Error).message || 'Upload failed');
      } finally {
        setUploading(false);
      }
    },
    [roomId, isConnected, sendMessage],
  );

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
            const msg = message as ChatMessage & { fileUrl?: string; fileName?: string; fileSize?: number };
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
                  {msg.type === 'image' && msg.fileUrl ? (
                    <Box sx={{ mb: 0.5 }}>
                      <Link href={msg.fileUrl} target="_blank" rel="noopener noreferrer" sx={{ display: 'block' }}>
                        <Box
                          component="img"
                          src={msg.fileUrl}
                          alt={msg.content || 'Image'}
                          sx={{ maxWidth: '100%', maxHeight: 240, borderRadius: 1 }}
                        />
                      </Link>
                      {msg.content && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {msg.content}
                        </Typography>
                      )}
                    </Box>
                  ) : msg.type === 'file' && msg.fileUrl ? (
                    <Box>
                      <Link
                        href={msg.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ color: 'inherit', textDecoration: 'underline' }}
                      >
                        {msg.fileName || 'Download file'}
                      </Link>
                      {msg.fileSize != null && (
                        <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                          {(msg.fileSize / 1024).toFixed(1)} KB
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    <Typography variant="body2">{message.content}</Typography>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5, mt: 0.5 }}>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {fTime(message.createdAt)}
                    </Typography>
                    <MessageStatusTicks message={message} isOwn={isOwn} />
                  </Box>
                </Box>
              </Box>
            );
          })}
          <div ref={messagesEndRef} />
        </Box>
      </Scrollbar>

      {uploadError && (
        <Typography variant="caption" color="error" sx={{ px: 2 }}>
          {uploadError}
        </Typography>
      )}

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1, alignItems: 'flex-end' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.doc,.docx"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        <Tooltip title={`Attach file (max ${MAX_FILE_SIZE_MB}MB)`}>
          <IconButton
            color="inherit"
            onClick={() => fileInputRef.current?.click()}
            disabled={!isConnected || uploading}
          >
            <Iconify icon="solar:paperclip-bold" width={24} />
          </IconButton>
        </Tooltip>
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
        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={!isConnected || (!input.trim() && !uploading)}
        >
          <Iconify icon="mingcute:send-fill" />
        </IconButton>
      </Box>
    </Box>
  );
}
