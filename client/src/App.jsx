import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LogoutModal from './components/LogoutModal';
import AdminLayout from './components/AdminLayout';
import OwnerLayout from './components/OwnerLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public & User Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import AuthPage from './pages/public/AuthPage';
import VenuesPage from './pages/public/VenuesPage';
import TurfDetailsPage from './pages/public/TurfDetailsPage';
import PaymentPage from './pages/public/PaymentPage';
import ProfilePage from './pages/public/ProfilePage';
import ListTurfPage from './pages/public/ListTurfPage';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBookings from './pages/admin/AdminBookings';
import AdminTurfs from './pages/admin/AdminTurfs';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRevenue from './pages/admin/AdminRevenue';
import AdminDisputes from './pages/admin/AdminDisputes';
import AdminSettings from './pages/admin/AdminSettings';

// Owner Portal Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerCalendar from './pages/owner/OwnerCalendar';
import OwnerTurfManagement from './pages/owner/OwnerTurfManagement';
import OwnerRevenue from './pages/owner/OwnerRevenue';
import OwnerReviews from './pages/owner/OwnerReviews';
import OwnerSettings from './pages/owner/OwnerSettings';

export default function App() {
  return (
    <>
      <Routes>
        {/* Public & Player Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/signup" element={<AuthPage initialMode="signup" />} />
        <Route path="/owner-signup" element={<AuthPage initialMode="owner-signup" />} />
        <Route path="/forgot-password" element={<AuthPage initialMode="forgot" />} />
        <Route path="/venues" element={<VenuesPage />} />
        <Route path="/venues/:id" element={<TurfDetailsPage />} />
        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <PaymentPage />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/list-turf"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']} redirectTo="/owner-signup">
              <ListTurfPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Portal Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="turfs" element={<AdminTurfs />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="revenue" element={<AdminRevenue />} />
          <Route path="disputes" element={<AdminDisputes />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Owner Portal Routes */}
        <Route
          path="/owner"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <OwnerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OwnerDashboard />} />
          <Route path="calendar" element={<OwnerCalendar />} />
          <Route path="turfs" element={<OwnerTurfManagement />} />
          <Route path="revenue" element={<OwnerRevenue />} />
          <Route path="reviews" element={<OwnerReviews />} />
          <Route path="settings" element={<OwnerSettings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <LogoutModal />
    </>
  );
}
