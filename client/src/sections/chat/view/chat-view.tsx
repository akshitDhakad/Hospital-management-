import { useSearchParams } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { ChatWindow } from '../chat-window';
import { ChatNewConversationDialog } from '../chat-new-conversation-dialog';

// ----------------------------------------------------------------------

type ChatRoom = {
  id: string;
  type: string;
  name: string | null;
  participants: { id: string; userId: string; name: string; email: string }[];
  lastMessage: { id: string; content: string; createdAt: string } | null;
  unreadCount: number;
  updatedAt: string;
};

export default function ChatView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const roomIdFromUrl = searchParams.get('room');

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(roomIdFromUrl);
  const [loading, setLoading] = useState(true);
  const [newChatOpen, setNewChatOpen] = useState(false);

  const loadRooms = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getChatRooms();
      setRooms(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    if (!roomIdFromUrl) return;
    setSelectedRoomId(roomIdFromUrl);
    if (rooms.some((r) => r.id === roomIdFromUrl)) return;
    api.getChatRoom(roomIdFromUrl).then((room) => {
      setRooms((prev) => (prev.some((r) => r.id === room.id) ? prev : [room, ...prev]));
    }).catch(() => {});
  }, [roomIdFromUrl, rooms]);

  const handleSelectRoom = (id: string) => {
    setSelectedRoomId(id);
    setSearchParams({ room: id }, { replace: true });
  };

  const handleNewDirectRoom = useCallback(
    async (otherUserId: string) => {
      try {
        const room = await api.getOrCreateDirectRoom(otherUserId);
        setRooms((prev) => {
          const exists = prev.some((r) => r.id === room.id);
          if (exists) return prev;
          return [room, ...prev];
        });
        setSelectedRoomId(room.id);
        setSearchParams({ room: room.id }, { replace: true });
        setNewChatOpen(false);
      } catch (err) {
        console.error(err);
      }
    },
    [setSearchParams]
  );

  const handleNewGroupRoom = useCallback(
    async (name: string, memberIds: string[]) => {
      try {
        const room = await api.createGroupRoom(name, memberIds);
        setRooms((prev) => [room, ...prev]);
        setSelectedRoomId(room.id);
        setSearchParams({ room: room.id }, { replace: true });
        setNewChatOpen(false);
      } catch (err) {
        console.error(err);
      }
    },
    [setSearchParams]
  );

  const handleRoomUpdated = useCallback(() => {
    loadRooms();
  }, [loadRooms]);

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Messages</Typography>
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => setNewChatOpen(true)}
          >
            New conversation
          </Button>
        </Box>

        <Card sx={{ display: 'flex', height: 700 }}>
          <Box
            sx={{
              width: 350,
              borderRight: 1,
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h6">Chats</Typography>
            </Box>
            <Scrollbar sx={{ flex: 1 }}>
              {loading ? (
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Loading...
                  </Typography>
                </Box>
              ) : rooms.length === 0 ? (
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    No conversations yet. Start a new one.
                  </Typography>
                </Box>
              ) : (
                <List disablePadding>
                  {rooms.map((room, index) => (
                    <div key={room.id}>
                      <ListItemButton
                        selected={selectedRoomId === room.id}
                        onClick={() => handleSelectRoom(room.id)}
                      >
                        <ListItemAvatar>
                          <Badge badgeContent={room.unreadCount} color="error">
                            <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.main' }}>
                              {room.name?.charAt(0) ?? 'C'}
                            </Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText
                          primary={room.name ?? 'Private Chat'}
                          primaryTypographyProps={{
                            noWrap: true,
                            fontWeight: room.unreadCount > 0 ? 600 : 400,
                          }}
                          secondary={room.lastMessage?.content}
                          secondaryTypographyProps={{ noWrap: true }}
                        />
                      </ListItemButton>
                      {index < rooms.length - 1 && <Divider />}
                    </div>
                  ))}
                </List>
              )}
            </Scrollbar>
          </Box>

          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {selectedRoomId ? (
              <ChatWindow
                roomId={selectedRoomId}
                onRoomUpdated={handleRoomUpdated}
              />
            ) : (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Select a chat or start a new conversation
                </Typography>
              </Box>
            )}
          </Box>
        </Card>
      </Box>

      <ChatNewConversationDialog
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onStartDirect={handleNewDirectRoom}
        onStartGroup={handleNewGroupRoom}
      />
    </Container>
  );
}
