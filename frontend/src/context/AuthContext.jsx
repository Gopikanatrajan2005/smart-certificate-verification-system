import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smartcert_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartcert_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyAuth() {
      if (token) {
        try {
          const userData = await api.getCurrentUser();
          setUser(userData);
          localStorage.setItem('smartcert_user', JSON.stringify(userData));
        } catch {
          // Token expired or invalid
          setToken(null);
          setUser(null);
          localStorage.removeItem('smartcert_token');
          localStorage.removeItem('smartcert_user');
        }
      }
      setLoading(false);
    }

    verifyAuth();
  }, [token]);

  const login = async (username, password) => {
    const res = await api.login(username, password);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('smartcert_token', res.token);
    localStorage.setItem('smartcert_user', JSON.stringify(res.user));
    return res;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Continue cleanup even if server call fails
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('smartcert_token');
      localStorage.removeItem('smartcert_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
