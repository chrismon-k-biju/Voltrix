import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'voltrix_auth_user';

const DEMO_USERS = [
  { _id: 'demo-admin', name: 'Admin User', email: 'admin@voltrix.com', phone: '9876543210', password: 'demo123', role: 'admin', status: 'Active' },
  { _id: 'demo-owner', name: 'Turf Owner', email: 'owner@voltrix.com', phone: '9876543211', password: 'demo123', role: 'owner', status: 'Active' },
  { _id: 'demo-user', name: 'Alex Player', email: 'user@voltrix.com', phone: '9876543212', password: 'demo123', role: 'user', status: 'Active' }
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (email, password) => {
    try {
      const data = await api.login({ email, password });
      setUser(data);
      return data;
    } catch (err) {
      // Fallback to demo/local accounts when backend is offline or demo account isn't seeded
      const normalized = email.trim().toLowerCase();
      const localUsers = JSON.parse(localStorage.getItem('voltrix_local_users') || '[]');
      const allLocal = [...DEMO_USERS, ...localUsers];
      const match = allLocal.find((u) => u.email.toLowerCase() === normalized);
      if (match && match.password === password) {
        if (match.status === 'Suspended') {
          throw new Error('Account is suspended. Please contact support.');
        }
        const { password: _, ...safeUser } = match;
        setUser(safeUser);
        return safeUser;
      }
      throw new Error(err.message || 'Invalid credentials.');
    }
  };

  const register = async ({ name, email, phone, password, role = 'user' }) => {
    try {
      const data = await api.register({ name, email, phone, password, role });
      setUser(data);
      return data;
    } catch (err) {
      // Fallback when backend is offline
      const localUsers = JSON.parse(localStorage.getItem('voltrix_local_users') || '[]');
      if (localUsers.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email already registered.');
      }
      const newUser = {
        _id: `local-${Date.now()}`,
        name,
        email: email.toLowerCase(),
        phone,
        password,
        role,
        status: 'Active',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('voltrix_local_users', JSON.stringify([newUser, ...localUsers]));
      const { password: _, ...safeUser } = newUser;
      setUser(safeUser);
      return safeUser;
    }
  };

  const updateCurrentUser = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const logout = () => {
    setUser(null);
    setShowLogoutModal(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateCurrentUser,
        showLogoutModal,
        setShowLogoutModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
