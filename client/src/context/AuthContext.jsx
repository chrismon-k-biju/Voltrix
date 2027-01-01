import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase';
import { firebaseService } from '../services/firebaseService';
import { validateStrongPassword } from '../utils/validation';

const AuthContext = createContext(null);

const STORAGE_KEY = 'voltrix_auth_user';

const DEMO_USERS = [
  { _id: 'demo-admin', name: 'Admin User', email: 'admin@voltrix.com', phone: '9876543210', password: 'demo123', role: 'admin', status: 'Active' },
  { _id: 'demo-owner', name: 'Turf Owner', email: 'owner@voltrix.com', phone: '9876543211', password: 'demo123', role: 'owner', status: 'Active' },
  { _id: 'demo-user', name: 'Alex Player', email: 'user@voltrix.com', phone: '9876543212', password: 'demo123', role: 'user', status: 'Active' }
];

function formatFirebaseAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Email is already registered.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  return err?.message || 'Authentication failed.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Sync Firebase Auth session + Firestore user profile
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }
      try {
        const profile = await firebaseService.getDocById('users', fbUser.uid);
        if (profile?.status === 'Suspended') {
          await signOut(auth);
          setUser(null);
        } else if (profile) {
          setUser(profile);
        } else {
          const fallbackProfile = {
            _id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
            email: fbUser.email?.toLowerCase() || '',
            phone: '',
            role: 'user',
            status: 'Active',
            createdAt: new Date().toISOString()
          };
          await firebaseService.setItem('users', fbUser.uid, fallbackProfile);
          setUser(fallbackProfile);
        }
      } catch (err) {
        console.error('Error loading Firebase user profile:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (email, password) => {
    const normalized = email.trim().toLowerCase();

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, normalized, password);
        let profile = await firebaseService.getDocById('users', cred.user.uid);
        if (!profile) {
          profile = await firebaseService.setItem('users', cred.user.uid, {
            name: cred.user.displayName || normalized.split('@')[0],
            email: normalized,
            phone: '',
            role: 'user',
            status: 'Active',
            createdAt: new Date().toISOString()
          });
        }
        if (profile.status === 'Suspended') {
          await signOut(auth);
          throw new Error('Account is suspended. Please contact support.');
        }
        setUser(profile);
        return profile;
      } catch (err) {
        throw new Error(formatFirebaseAuthError(err));
      }
    }

    // Local fallback when Firebase env vars are not yet configured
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
    throw new Error('Invalid email or password.');
  };

  const register = async ({ name, email, phone, password, role = 'user' }) => {
    const normalized = email.trim().toLowerCase();
    const pwdErr = validateStrongPassword(password);
    if (pwdErr) throw new Error(pwdErr);

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, normalized, password);
        const profile = await firebaseService.setItem('users', cred.user.uid, {
          name: name.trim(),
          email: normalized,
          phone: phone.trim(),
          role,
          status: 'Active',
          createdAt: new Date().toISOString()
        });
        setUser(profile);
        return profile;
      } catch (err) {
        throw new Error(formatFirebaseAuthError(err));
      }
    }

    // Local fallback when Firebase env vars are not yet configured
    const localUsers = JSON.parse(localStorage.getItem('voltrix_local_users') || '[]');
    if (localUsers.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('Email already registered.');
    }
    const newUser = {
      _id: `local-${Date.now()}`,
      name: name.trim(),
      email: normalized,
      phone: phone.trim(),
      password,
      role,
      status: 'Active',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('voltrix_local_users', JSON.stringify([newUser, ...localUsers]));
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    return safeUser;
  };

  const resetPassword = async (email) => {
    const normalized = email.trim().toLowerCase();
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, normalized);
      } catch (err) {
        throw new Error(formatFirebaseAuthError(err));
      }
    }
  };

  const updateCurrentUser = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('Firebase signOut error:', err);
      }
    }
    setUser(null);
    setShowLogoutModal(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isFirebaseConfigured,
        login,
        register,
        resetPassword,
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
