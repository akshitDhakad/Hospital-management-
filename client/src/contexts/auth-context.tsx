import type { User } from 'src/types';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type AuthContextType = {
  user: User | null;
  userRole: string | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    // Load user from localStorage or fetch from API
    const token = localStorage.getItem('token');
    if (token) {
      // Try to fetch current user profile
      api
        .getCurrentUserProfile()
        .then((profile) => {
          const roleCode = profile.role?.code || null;
          const userData: User = {
            id: profile.id,
            name: profile.staff
              ? `${profile.staff.firstName || ''} ${profile.staff.lastName || ''}`.trim() || profile.email
              : profile.email,
            email: profile.email,
            avatar: '/assets/images/avatar/avatar_1.jpg',
            status: 'online',
          };
          setUser(userData);
          setUserRole(roleCode);
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.setItem('userRole', roleCode || '');
        })
        .catch(() => {
          // Token might be expired, try refresh token
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            // Try to refresh token
            const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
            fetch(`${API_BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken }),
            })
              .then((res) => res.json())
              .then((data) => {
                if (data.accessToken) {
                  localStorage.setItem('token', data.accessToken);
                  // Retry fetching profile
                  return api.getCurrentUserProfile();
                }
                throw new Error('Refresh failed');
              })
              .then((profile) => {
                const roleCode = profile.role?.code || null;
                const userData: User = {
                  id: profile.id,
                  name: profile.staff
                    ? `${profile.staff.firstName || ''} ${profile.staff.lastName || ''}`.trim() || profile.email
                    : profile.email,
                  email: profile.email,
                  avatar: '/assets/images/avatar/avatar_1.jpg',
                  status: 'online',
                };
                setUser(userData);
                setUserRole(roleCode);
                localStorage.setItem('user', JSON.stringify(userData));
                localStorage.setItem('userRole', roleCode || '');
              })
              .catch(() => {
                // Refresh failed, clear tokens
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                localStorage.removeItem('userRole');
              });
          } else {
            // No refresh token, clear everything
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            localStorage.removeItem('userRole');
          }
        });
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store tokens
      if (data.accessToken) {
        localStorage.setItem('token', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken || '');
      }

      // Fetch full profile after login
      try {
        const profile = await api.getCurrentUserProfile();
        const roleCode = profile.role?.code || null;
        const userData: User = {
          id: profile.id,
          name: profile.staff
            ? `${profile.staff.firstName || ''} ${profile.staff.lastName || ''}`.trim() || profile.email
            : profile.email,
          email: profile.email,
          avatar: '/assets/images/avatar/avatar_1.jpg',
          status: 'online',
        };
        setUser(userData);
        setUserRole(roleCode);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userRole', roleCode || '');
      } catch {
        // Fallback to basic user data from login response
        const userData: User = {
          id: data.user.id,
          name: data.user.staff?.firstName
            ? `${data.user.staff.firstName} ${data.user.staff.lastName || ''}`.trim()
            : data.user.email,
          email: data.user.email,
          avatar: '/assets/images/avatar/avatar_1.jpg',
          status: 'online',
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (error) {
      // Fallback to demo user for development
      const demoUser: User = {
        id: '1',
        name: 'John Doe',
        email,
        avatar: '/assets/images/avatar/avatar_1.jpg',
        status: 'online',
      };
      setUser(demoUser);
      localStorage.setItem('user', JSON.stringify(demoUser));
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setUserRole(null);
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...updates };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    }
  };

  // Load role from localStorage on mount
  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    if (storedRole) {
      setUserRole(storedRole);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        isAuthenticated: !!user,
        isSuperAdmin: userRole === 'SUPER_ADMIN',
        login,
        logout,
        updateUser,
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

