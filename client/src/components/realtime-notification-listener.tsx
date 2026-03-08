import { useEffect } from 'react';

import { useSocket } from 'src/contexts/socket-context';
import { useNotifications } from 'src/contexts/notification-context';

/**
 * Subscribes to socket 'notification' events and pushes them into the notification context.
 * Must be rendered inside both SocketProvider and NotificationProvider.
 */
export function RealtimeNotificationListener() {
  const { socket, isConnected } = useSocket();
  const { addNotification } = useNotifications();

  useEffect(() => {
    if (!socket || !isConnected) {
      return undefined;
    }

    const handler = (payload: {
      id: string;
      type?: string;
      title: string;
      message: string;
      link?: string;
      createdAt?: string;
      metadata?: { roomType?: 'GROUP' | 'DIRECT' };
    }) => {
      addNotification({
        id: payload.id,
        userId: '',
        type: (payload.type as any) || 'system',
        title: payload.title,
        message: payload.message,
        read: false,
        link: payload.link,
        metadata: payload.metadata,
        createdAt: payload.createdAt ?? new Date().toISOString(),
      });
    };

    socket.on('notification', handler);
    return () => {
      socket.off('notification', handler);
    };
  }, [socket, isConnected, addNotification]);

  return null;
}
