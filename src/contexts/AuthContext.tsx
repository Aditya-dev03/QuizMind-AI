import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

interface User {
  id: string;
  name: string;
  email: string;
  quizzesAttempted: number;
  averageScore: number;
  streak: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateUserStats: (attemptAccuracy: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    try {
      const savedToken = localStorage.getItem('token');
      console.log('[AUTH] Initial token from localStorage:', savedToken ? `Found (length: ${savedToken.length})` : 'None');
      return savedToken;
    } catch (e) {
      console.warn('[AUTH] localStorage not accessible during initialization:', e);
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      console.log('[AUTH] fetchProfile executing...', token ? 'with token' : 'without token');
      if (!token) {
        console.log('[AUTH] No token — skipping profile fetch, setting loading=false');
        setLoading(false);
        return;
      }
      try {
        // The api instance interceptor automatically attaches Bearer token from localStorage
        const response = await api.get('/auth/me');
        console.log('[AUTH] /me response:', response.data);
        if (response.data.success) {
          const u = response.data.data;
          setUser({
            id: u._id,
            name: u.name,
            email: u.email,
            quizzesAttempted: u.quizzesAttempted,
            averageScore: u.averageScore,
            streak: u.streak,
          });
          console.log('[AUTH] User state restored from token:', u.name);
        } else {
          console.warn('[AUTH] Profile fetch returned success=false — logging out');
          logoutCleanup();
        }
      } catch (error) {
        console.error('[AUTH] Failed to fetch profile (token may be expired/invalid):', error);
        logoutCleanup();
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Internal cleanup without navigation (navigation handled at component level)
  function logoutCleanup() {
    try {
      localStorage.removeItem('token');
    } catch (e) {
      console.warn('[AUTH] localStorage removeItem failed:', e);
    }
    setToken(null);
    setUser(null);
  }

  const signup = async (name: string, email: string, password: string) => {
    console.log('[AUTH] signup() called for:', email);
    try {
      const response = await api.post('/auth/signup', { name, email, password });
      console.log('[AUTH] Signup response received:', response.data);
      if (response.data.success) {
        const { token: receivedToken, user: userData } = response.data;
        try {
          localStorage.setItem('token', receivedToken);
          console.log('[AUTH] JWT stored in localStorage after signup');
        } catch (e) {
          console.warn('[AUTH] localStorage.setItem failed on signup:', e);
        }
        setToken(receivedToken);
        setUser(userData);
        console.log('[AUTH] User loaded after signup:', userData.name);
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Signup failed' };
    } catch (error: unknown) {
      console.error('[AUTH] Signup exception:', error);
      const apiErr = error as { response?: { data?: { message?: string } } };
      return { success: false, message: apiErr.response?.data?.message || 'Signup failed. Please try again.' };
    }
  };

  const login = async (email: string, password: string) => {
    console.log('[AUTH] login() called for:', email);
    try {
      const response = await api.post('/auth/login', { email, password });
      console.log('[AUTH] Login response received:', response.data);
      if (response.data.success) {
        const { token: receivedToken, user: userData } = response.data;
        try {
          localStorage.setItem('token', receivedToken);
          console.log('[AUTH] JWT stored in localStorage after login');
        } catch (e) {
          console.warn('[AUTH] localStorage.setItem failed on login:', e);
        }
        setToken(receivedToken);
        setUser(userData);
        console.log('[AUTH] User loaded after login:', userData.name);
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (error: unknown) {
      console.error('[AUTH] Login exception:', error);
      const apiErr = error as { response?: { data?: { message?: string } } };
      return { success: false, message: apiErr.response?.data?.message || 'Invalid email or password.' };
    }
  };

  const logout = () => {
    console.log('[AUTH] logout() called — clearing token and user state');
    logoutCleanup();
    // Navigation to /login is handled by the ProtectedRoute component
    // which will redirect when user becomes null
  };

  const updateUserStats = (attemptAccuracy: number) => {
    console.log('[AUTH] updateUserStats() called, accuracy:', attemptAccuracy);
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      const prevAttempted = prev.quizzesAttempted || 0;
      const nextAttempted = prevAttempted + 1;
      const nextAverage = Math.round(((prev.averageScore * prevAttempted) + attemptAccuracy) / nextAttempted);
      return {
        ...prev,
        quizzesAttempted: nextAttempted,
        averageScore: nextAverage,
        streak: prev.streak,
      };
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, signup, login, logout, updateUserStats }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
