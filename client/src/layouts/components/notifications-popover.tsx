import type { IconButtonProps } from '@mui/material/IconButton';

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';

import { fToNow } from 'src/utils/format-time';

import { useNotifications } from 'src/contexts/notification-context';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

type NotificationItemProps = {
  id: string;
  type: string;
  title: string;
  isUnRead: boolean;
  description: string;
  avatarUrl: string | null;
  postedAt: string | number | null;
  link?: string;
  /** For chat_message: 'GROUP' | 'DIRECT' to show Group/Person badge */
  roomType?: 'GROUP' | 'DIRECT';
};

export type NotificationsPopoverProps = IconButtonProps & {
  data?: NotificationItemProps[];
};

export function NotificationsPopover({ data = [], sx, ...other }: NotificationsPopoverProps) {
  const navigate = useNavigate();
  const { notifications: contextNotifications, unreadCount, markAllAsRead, markAsRead } = useNotifications();
  
  // Use only real-time and stored notifications from context (no static/mock data)
  const notifications = contextNotifications.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    isUnRead: !n.read,
    description: n.message,
    avatarUrl: null,
    postedAt: n.createdAt,
    link: n.link,
    roomType: (n.metadata as { roomType?: 'GROUP' | 'DIRECT' })?.roomType,
  }));

  const totalUnRead = unreadCount;

  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);

  const handleOpenPopover = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenPopover(event.currentTarget);
  }, []);

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    markAllAsRead();
  }, [markAllAsRead]);

  return (
    <>
      <IconButton
        color={openPopover ? 'primary' : 'default'}
        onClick={handleOpenPopover}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <Iconify width={24} icon="solar:bell-bing-bold-duotone" />
        </Badge>
      </IconButton>

      <Popover
        open={!!openPopover}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              width: 360,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            },
          },
        }}
      >
        <Box
          sx={{
            py: 2,
            pl: 2.5,
            pr: 1.5,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">Notifications</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {totalUnRead > 0 ? `${totalUnRead} unread` : 'No unread notifications'}
            </Typography>
          </Box>

          {totalUnRead > 0 && (
            <Tooltip title=" Mark all as read">
              <IconButton color="primary" onClick={handleMarkAllAsRead}>
                <Iconify icon="eva:done-all-fill" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Scrollbar fillContent sx={{ minHeight: 240, maxHeight: 400 }}>
          {notifications.length === 0 ? (
            <Box sx={{ py: 4, px: 2.5, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No notifications yet. New chat messages and alerts will appear here.
              </Typography>
            </Box>
          ) : (
          <List
            disablePadding
            subheader={
              <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
                New
              </ListSubheader>
            }
          >
            {notifications.slice(0, 8).map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onNavigate={(link) => {
                  handleClosePopover();
                  if (link) navigate(link);
                }}
                onMarkAsRead={markAsRead}
              />
            ))}
          </List>
          )}
        </Scrollbar>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Box sx={{ p: 1 }}>
          <Button
            fullWidth
            disableRipple
            color="inherit"
            onClick={() => {
              handleClosePopover();
              navigate('/chat');
            }}
          >
            View all
          </Button>
        </Box>
      </Popover>
    </>
  );
}

// ----------------------------------------------------------------------

function NotificationItem({
  notification,
  onNavigate,
  onMarkAsRead,
}: {
  notification: NotificationItemProps;
  onNavigate: (link?: string) => void;
  onMarkAsRead: (id: string) => void;
}) {
  const { avatarUrl, title } = renderContent(notification);

  const handleClick = () => {
    if (notification.isUnRead) {
      onMarkAsRead(notification.id);
    }
    onNavigate(notification.link);
  };

  return (
    <ListItemButton
      onClick={handleClick}
      sx={{
        py: 1.5,
        px: 2.5,
        mt: '1px',
        ...(notification.isUnRead && {
          bgcolor: 'action.selected',
        }),
      }}
    >
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>{avatarUrl}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={title}
        secondary={
          <Typography
            variant="caption"
            sx={{
              mt: 0.5,
              gap: 0.5,
              display: 'flex',
              alignItems: 'center',
              color: 'text.disabled',
            }}
          >
            <Iconify width={14} icon="solar:clock-circle-outline" />
            {fToNow(notification.postedAt)}
          </Typography>
        }
      />
    </ListItemButton>
  );
}

// ----------------------------------------------------------------------

function renderContent(notification: NotificationItemProps) {
  const chatBadge =
    notification.type === 'chat_message' && notification.roomType ? (
      <Chip
        size="small"
        label={notification.roomType === 'GROUP' ? 'Group' : 'Person'}
        sx={{
          ml: 0.5,
          height: 20,
          fontSize: '0.7rem',
          ...(notification.roomType === 'GROUP'
            ? { bgcolor: 'primary.lighter', color: 'primary.darker' }
            : { bgcolor: 'grey.200', color: 'grey.700' }),
        }}
      />
    ) : null;

  const title = (
    <Typography variant="subtitle2" component="span" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
      {notification.title}
      {chatBadge}
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary', display: 'block', width: '100%' }}>
        {notification.description}
      </Typography>
    </Typography>
  );

  if (notification.type === 'order-placed') {
    return {
      avatarUrl: (
        <img
          alt={notification.title}
          src="/assets/icons/notification/ic-notification-package.svg"
        />
      ),
      title,
    };
  }
  if (notification.type === 'order-shipped') {
    return {
      avatarUrl: (
        <img
          alt={notification.title}
          src="/assets/icons/notification/ic-notification-shipping.svg"
        />
      ),
      title,
    };
  }
  if (notification.type === 'mail') {
    return {
      avatarUrl: (
        <img alt={notification.title} src="/assets/icons/notification/ic-notification-mail.svg" />
      ),
      title,
    };
  }
  if (notification.type === 'chat_message' || notification.type === 'chat-message') {
    return {
      avatarUrl: (
        <img alt={notification.title} src="/assets/icons/notification/ic-notification-chat.svg" />
      ),
      title,
    };
  }
  return {
    avatarUrl: notification.avatarUrl ? (
      <img alt={notification.title} src={notification.avatarUrl} />
    ) : null,
    title,
  };
}
