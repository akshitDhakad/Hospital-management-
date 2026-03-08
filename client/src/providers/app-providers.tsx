import { type ReactNode } from 'react';

import { SocketProvider } from 'src/contexts/socket-context';
import { SettingsProvider } from 'src/contexts/settings-context';
import { useAuth, AuthProvider } from 'src/contexts/auth-context';
import { NotificationProvider } from 'src/contexts/notification-context';

import { RealtimeNotificationListener } from 'src/components/realtime-notification-listener';

// ----------------------------------------------------------------------

type AppProvidersProps = {
  children: ReactNode;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const socketUrl = import.meta.env.VITE_SOCKET_URL || API_URL.replace(/\/api\/?$/, '');

function InnerProviders({ children }: AppProvidersProps) {
  const { user } = useAuth();

  return (
    <NotificationProvider userId={user?.id || ''}>
      <SocketProvider userId={user?.id || ''} serverUrl={socketUrl}>
        <RealtimeNotificationListener />
        {children}
      </SocketProvider>
    </NotificationProvider>
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SettingsProvider>
      <AuthProvider>
        <InnerProviders>{children}</InnerProviders>
      </AuthProvider>
    </SettingsProvider>
  );
}

