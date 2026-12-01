import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user session on mount if token exists
  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('aura_auth_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.auth.getMe();
        if (response.success && response.user) {
          setUser(response.user);
        } else {
          localStorage.removeItem('aura_auth_token');
          setUser(null);
        }
      } catch {
        localStorage.removeItem('aura_auth_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    if (res.success && res.token) {
      localStorage.setItem('aura_auth_token', res.token);
      setUser(res.user);
      return res.user;
    }
    throw new Error(res.error || 'Login failed.');
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    if (res.success && res.token) {
      localStorage.setItem('aura_auth_token', res.token);
      setUser(res.user);
      return res.user;
    }
    throw new Error(res.error || 'Registration failed.');
  };

  const logout = () => {
    localStorage.removeItem('aura_auth_token');
    setUser(null);
  };

  const updateProfile = async (data) => {
    const res = await api.auth.updateProfile(data);
    if (res.success && res.user) {
      setUser(res.user);
      return res.user;
    }
  };

  const value = {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    isCustomer: user?.role === 'customer',
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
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
