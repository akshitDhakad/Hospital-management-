import type { User } from 'src/types';

import { useState, useEffect, useContext, createContext, useCallback, type ReactNode } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

function profileToUser(profile: { id?: string; sub?: string; email: string; role?: { code?: string }; staff?: { firstName?: string; lastName?: string } }): User {
  const id = profile.id ?? profile.sub ?? '';
  const name = profile.staff
    ? `${profile.staff.firstName ?? ''} ${profile.staff.lastName ?? ''}`.trim() || profile.email
    : profile.email;
  return {
    id,
    name,
    email: profile.email,
    avatar: '/assets/images/avatar/avatar_1.jpg',
    status: 'online',
  };
}

type AuthContextType = {
  user: User | null;
  userRole: string | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.getSessionUser();
      const roleCode = data.role?.code ?? null;
      setUser(profileToUser({ ...data, id: data.sub ?? data.id }));
      setUserRole(roleCode);
    } catch {
      setUser(null);
      setUserRole(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const { user: sessionUser } = await api.login(email, password);
    setUser(profileToUser(sessionUser));
    setUserRole(sessionUser.role?.code ?? null);
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setUserRole(null);
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        isAuthenticated: !!user,
        isSuperAdmin: userRole === 'SUPER_ADMIN',
        isLoading,
        login,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
