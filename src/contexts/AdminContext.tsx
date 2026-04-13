import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Admin, AdminBio } from '../types';

interface AdminContextType {
  admin: Admin | null;
  bio: AdminBio | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateBio: (updates: Partial<AdminBio>) => Promise<void>;
  isLoading: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [bio, setBio] = useState<AdminBio | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpiry, setSessionExpiry] = useState<string | null>(null);

  const apiUrl = import.meta.env.VITE_SUPABASE_URL;
  const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  useEffect(() => {
    const storedToken = localStorage.getItem('admin_token');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedToken && storedExpiry) {
      const expiryTime = new Date(storedExpiry).getTime();
      const now = new Date().getTime();

      if (expiryTime > now) {
        verifyToken(storedToken);
      } else {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('session_expiry');
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionExpiry || !token) return;

    const checkSession = setInterval(() => {
      const expiryTime = new Date(sessionExpiry).getTime();
      const now = new Date().getTime();
      const timeLeft = expiryTime - now;

      if (timeLeft <= 0) {
        logout();
        alert('Your session has expired. Please login again.');
      } else if (timeLeft <= 300000 && timeLeft > 299000) {
        alert('Your session will expire in 5 minutes. Please save your work.');
      }
    }, 60000);

    return () => clearInterval(checkSession);
  }, [sessionExpiry, token]);

  const verifyToken = async (token: string) => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-auth/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        const data = await response.json();
        setAdmin(data.admin);
        setBio(data.bio);
        setToken(token);
        setSessionExpiry(data.expiresAt);
      } else {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('session_expiry');
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      localStorage.removeItem('admin_token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    const response = await fetch(`${apiUrl}/functions/v1/admin-auth/login`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data = await response.json();
    setAdmin(data.admin);
    setBio(data.bio);
    setToken(data.token);
    setSessionExpiry(data.expiresAt);
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('session_expiry', data.expiresAt);
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch(`${apiUrl}/functions/v1/admin-auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        });
      } catch (error) {
        console.error('Logout failed:', error);
      }
    }

    setAdmin(null);
    setBio(null);
    setToken(null);
    setSessionExpiry(null);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('session_expiry');
  };

  const updateBio = async (updates: Partial<AdminBio>) => {
    if (!token) return;

    const response = await fetch(`${apiUrl}/functions/v1/admin-management/bio/update`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ updates }),
    });

    if (!response.ok) {
      throw new Error('Failed to update bio');
    }

    const data = await response.json();
    setBio(data.bio);
  };

  return (
    <AdminContext.Provider value={{ admin, bio, token, login, logout, updateBio, isLoading }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
