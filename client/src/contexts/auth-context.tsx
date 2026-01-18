import type { User } from 'src/types';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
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

  useEffect(() => {
    // Load user from localStorage or fetch from API
    const token = localStorage.getItem('token');
    if (token) {
      // Try to fetch current user profile
      api
        .getCurrentUserProfile()
        .then((profile) => {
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
          localStorage.setItem('user', JSON.stringify(userData));
        })
        .catch(() => {
          // Fallback to stored user or demo
          const stored = localStorage.getItem('user');
          if (stored) {
            try {
              setUser(JSON.parse(stored));
            } catch {
              // Ignore parse errors
            }
          }
        });
    } else {
      // No token, check for stored user
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          // Ignore parse errors
        }
      }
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
        localStorage.setItem('user', JSON.stringify(userData));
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
    localStorage.removeItem('user');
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

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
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

