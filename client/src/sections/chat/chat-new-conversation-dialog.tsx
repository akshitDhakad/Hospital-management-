import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import List from '@mui/material/List';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import ListItemText from '@mui/material/ListItemText';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

type ChatNewConversationDialogProps = {
  open: boolean;
  onClose: () => void;
  onStartDirect: (otherUserId: string) => void;
  onStartGroup: (name: string, memberIds: string[]) => void;
};

export function ChatNewConversationDialog({
  open,
  onClose,
  onStartDirect,
  onStartGroup,
}: ChatNewConversationDialogProps) {
  const [tab, setTab] = useState<'direct' | 'group'>('direct');
  const [users, setUsers] = useState<{ id: string; email: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [groupName, setGroupName] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) {
      setSearch('');
      setGroupName('');
      setSelectedMemberIds(new Set());
      api.getChatUsers().then(setUsers).catch(() => setUsers([]));
    }
  }, [open]);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleStartDirect = (userId: string) => {
    onStartDirect(userId);
  };

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedMemberIds.size === 0) return;
    onStartGroup(groupName.trim(), Array.from(selectedMemberIds));
  };

  const toggleGroupMember = (userId: string) => {
    setSelectedMemberIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>New conversation</DialogTitle>
      <DialogContent>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          <Tab label="One-to-one" value="direct" />
          <Tab label="Group" value="group" />
        </Tabs>

        {tab === 'direct' && (
          <>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" width={24} />
                  </InputAdornment>
                ),
              }}
            />
            <Scrollbar sx={{ maxHeight: 320 }}>
              <List disablePadding>
                {filteredUsers.map((user) => (
                  <ListItemButton
                    key={user.id}
                    onClick={() => handleStartDirect(user.id)}
                  >
                    <ListItemAvatar>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: 'primary.lighter',
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          typography: 'subtitle1',
                        }}
                      >
                        {user.name.charAt(0)}
                      </Box>
                    </ListItemAvatar>
                    <ListItemText primary={user.name} secondary={user.email} />
                  </ListItemButton>
                ))}
              </List>
            </Scrollbar>
          </>
        )}

        {tab === 'group' && (
          <>
            <TextField
              fullWidth
              size="small"
              label="Group name"
              placeholder="Enter group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              Select members
            </Typography>
            <Scrollbar sx={{ maxHeight: 280 }}>
              <List disablePadding>
                {filteredUsers.map((user) => (
                  <ListItemButton
                    key={user.id}
                    onClick={() => toggleGroupMember(user.id)}
                    selected={selectedMemberIds.has(user.id)}
                  >
                    <ListItemAvatar>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: selectedMemberIds.has(user.id) ? 'primary.main' : 'grey.200',
                          color: selectedMemberIds.has(user.id) ? 'primary.contrastText' : 'text.secondary',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          typography: 'subtitle1',
                        }}
                      >
                        {user.name.charAt(0)}
                      </Box>
                    </ListItemAvatar>
                    <ListItemText primary={user.name} secondary={user.email} />
                    {selectedMemberIds.has(user.id) && (
                      <Iconify icon="solar:check-circle-bold" width={24} color="primary.main" />
                    )}
                  </ListItemButton>
                ))}
              </List>
            </Scrollbar>
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleCreateGroup}
                disabled={!groupName.trim() || selectedMemberIds.size === 0}
              >
                Create group
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
