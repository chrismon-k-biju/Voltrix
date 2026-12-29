import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const DataContext = createContext(null);

const SEED_TURFS = [
  {
    _id: 'turf-1',
    name: 'Central Arena - 5s Football',
    location: 'Alappuzha, Kerala',
    type: 'Football',
    description: 'FIFA-approved synthetic turf with high-mast floodlights and changing rooms.',
    amenities: ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms'],
    photos: ['/images/download-1.jpeg'],
    slotDuration: 60,
    standardRate: 1200,
    basePrice: 1200,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '18:00', endTime: '22:00', rate: 1600 },
    blockedDates: [],
    status: 'Active'
  },
  {
    _id: 'turf-2',
    name: 'North End Cricket Nets',
    location: 'Ernakulam, Kerala',
    type: 'Cricket, Football',
    description: 'Professional grade box cricket & multi-sport arena with spectator seating.',
    amenities: ['Parking', 'Drinking Water', 'Cafeteria', 'Floodlights'],
    photos: ['/images/download-3.jpeg'],
    slotDuration: 60,
    standardRate: 1000,
    basePrice: 1000,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '17:00', endTime: '21:00', rate: 1300 },
    blockedDates: [],
    status: 'Active'
  },
  {
    _id: 'turf-3',
    name: 'Greenfield Sports Arena',
    location: 'Calicut, Kerala',
    type: 'Football, Tennis',
    description: 'Well-maintained grass and synthetic turfs ideal for evening leagues and practice.',
    amenities: ['Parking', 'Shower', 'Lights'],
    photos: ['/images/turf-life.jpeg'],
    slotDuration: 60,
    standardRate: 900,
    basePrice: 900,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '18:00', endTime: '22:00', rate: 1200 },
    blockedDates: [],
    status: 'Active'
  },
  {
    _id: 'turf-4',
    name: 'Riverside Badminton & Basketball Hub',
    location: 'Trivandrum, Kerala',
    type: 'Badminton, Basketball',
    description: 'Indoor cushioned wooden courts with tournament-grade lighting and ventilation.',
    amenities: ['Indoor', 'Parking', 'Locker Room', 'Drinking Water'],
    photos: ['/images/top-badminton-2024.jpeg'],
    slotDuration: 60,
    standardRate: 700,
    basePrice: 700,
    peakPricingRule: { days: ['Fri', 'Sat', 'Sun'], startTime: '17:00', endTime: '21:00', rate: 950 },
    blockedDates: [],
    status: 'Active'
  }
];

const TODAY = new Date().toISOString().split('T')[0];

const SEED_BOOKINGS = [
  {
    _id: 'bk-1001',
    turfId: 'turf-1',
    turfName: 'Central Arena - 5s Football',
    customerName: 'Rahul Sharma',
    customerPhone: '9876543210',
    date: TODAY,
    time: '18:00 - 19:00',
    price: 1200,
    offerCode: 'WELCOME10',
    bookingStatus: 'Confirmed',
    paymentStatus: 'Paid',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'bk-1002',
    turfId: 'turf-2',
    turfName: 'North End Cricket Nets',
    customerName: 'Priya Nair',
    customerPhone: '9847123456',
    date: TODAY,
    time: '19:00 - 20:00',
    price: 1000,
    offerCode: '',
    bookingStatus: 'Confirmed',
    paymentStatus: 'Paid',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'bk-1003',
    turfId: 'turf-3',
    turfName: 'Greenfield Sports Arena',
    customerName: 'Muhammed Afreen',
    customerPhone: '9745011223',
    date: TODAY,
    time: '20:00 - 21:00',
    price: 900,
    offerCode: '',
    bookingStatus: 'Confirmed',
    paymentStatus: 'Unpaid',
    createdAt: new Date().toISOString()
  }
];

const SEED_USERS = [
  { _id: 'u-1', name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210', role: 'user', status: 'Active', createdAt: '2025-10-12' },
  { _id: 'u-2', name: 'Priya Nair', email: 'priya@example.com', phone: '9847123456', role: 'user', status: 'Active', createdAt: '2025-10-15' },
  { _id: 'u-3', name: 'Justin Varghese', email: 'justin@voltrix.com', phone: '9895123456', role: 'owner', status: 'Active', createdAt: '2025-09-20' },
  { _id: 'u-4', name: 'Admin User', email: 'admin@voltrix.com', phone: '9876543200', role: 'admin', status: 'Active', createdAt: '2025-08-01' }
];

const SEED_OFFERS = [
  { id: 'off-1', code: 'VOLTRIX10', discountPercent: 10, description: '10% off on all weekday turf bookings', active: true, expiry: '2026-12-31' },
  { id: 'off-2', code: 'WEEKEND20', discountPercent: 20, description: '20% off for weekend morning slots', active: true, expiry: '2026-12-31' },
  { id: 'off-3', code: 'FIRSTGAME', discountPercent: 15, description: '15% off on your first booking', active: true, expiry: '2026-12-31' }
];

const SEED_REVIEWS = [
  { id: 'rev-1', turfId: 'turf-1', turfName: 'Central Arena - 5s Football', author: 'Priya Vardhan', rating: 5, comment: 'Spotless turf and bright floodlights! Smooth booking experience.', date: '2026-12-20', reply: 'Thank you Priya! Hope to see your team again soon.' },
  { id: 'rev-2', turfId: 'turf-2', turfName: 'North End Cricket Nets', author: 'Justin Varghese', rating: 4, comment: 'Great nets and easy parking. Water dispenser was super handy.', date: '2026-12-22', reply: '' },
  { id: 'rev-3', turfId: 'turf-1', turfName: 'Central Arena - 5s Football', author: 'Muhammed Afreen', rating: 5, comment: 'Booked during lunch break and got instant confirmation. 10/10!', date: '2026-12-26', reply: '' }
];

const SEED_NOTIFICATIONS = [
  { id: 'n-1', title: 'New Booking Confirmed', message: 'Rahul Sharma booked Central Arena (18:00 - 19:00).', time: '10 mins ago', type: 'booking', read: false },
  { id: 'n-2', title: 'New Owner Application', message: 'A new turf listing request was submitted from Kochi.', time: '2 hours ago', type: 'turf', read: false },
  { id: 'n-3', title: 'Daily Settlement Complete', message: 'Yesterday’s owner payouts were processed successfully.', time: '1 day ago', type: 'payment', read: true }
];

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }) {
  const [turfs, setTurfs] = useState(() => loadLS('voltrix_turfs', SEED_TURFS));
  const [bookings, setBookings] = useState(() => loadLS('voltrix_bookings', SEED_BOOKINGS));
  const [users, setUsers] = useState(() => loadLS('voltrix_users', SEED_USERS));
  const [offers, setOffers] = useState(() => loadLS('voltrix_offers', SEED_OFFERS));
  const [reviews, setReviews] = useState(() => loadLS('voltrix_reviews', SEED_REVIEWS));
  const [notifications, setNotifications] = useState(() => loadLS('voltrix_notifications', SEED_NOTIFICATIONS));
  const [backendConnected, setBackendConnected] = useState(false);

  const syncFromBackend = useCallback(async () => {
    try {
      const [remoteTurfs, remoteBookings, remoteUsers] = await Promise.all([
        api.getTurfs(true),
        api.getBookings(),
        api.getUsers()
      ]);
      if (Array.isArray(remoteTurfs) && remoteTurfs.length > 0) setTurfs(remoteTurfs);
      if (Array.isArray(remoteBookings)) setBookings(remoteBookings);
      if (Array.isArray(remoteUsers) && remoteUsers.length > 0) setUsers(remoteUsers);
      setBackendConnected(true);
    } catch {
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    syncFromBackend();
  }, [syncFromBackend]);

  useEffect(() => { localStorage.setItem('voltrix_turfs', JSON.stringify(turfs)); }, [turfs]);
  useEffect(() => { localStorage.setItem('voltrix_bookings', JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { localStorage.setItem('voltrix_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('voltrix_offers', JSON.stringify(offers)); }, [offers]);
  useEffect(() => { localStorage.setItem('voltrix_reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('voltrix_notifications', JSON.stringify(notifications)); }, [notifications]);

  // Turf actions
  const addTurf = async (turfData) => {
    try {
      const saved = await api.createTurf(turfData);
      setTurfs((prev) => [saved, ...prev]);
      return saved;
    } catch {
      const localTurf = { _id: `turf-${Date.now()}`, status: 'Active', ...turfData };
      setTurfs((prev) => [localTurf, ...prev]);
      return localTurf;
    }
  };

  const updateTurf = async (id, updates) => {
    try {
      const saved = await api.updateTurf(id, updates);
      setTurfs((prev) => prev.map((t) => (t._id === id ? saved : t)));
      return saved;
    } catch {
      setTurfs((prev) => prev.map((t) => (t._id === id ? { ...t, ...updates } : t)));
    }
  };

  const deactivateTurf = async (id) => {
    try {
      await api.deleteTurf(id);
    } catch {
      // fallback local
    }
    setTurfs((prev) => prev.map((t) => (t._id === id ? { ...t, status: 'Inactive' } : t)));
  };

  // Booking actions
  const addBooking = async (bookingData) => {
    try {
      const saved = await api.createBooking(bookingData);
      setBookings((prev) => [saved, ...prev]);
      return saved;
    } catch {
      const localBooking = {
        _id: `bk-${Date.now()}`,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid',
        createdAt: new Date().toISOString(),
        ...bookingData
      };
      setBookings((prev) => [localBooking, ...prev]);
      return localBooking;
    }
  };

  const updateBooking = async (id, updates) => {
    try {
      const saved = await api.updateBooking(id, updates);
      setBookings((prev) => prev.map((b) => (b._id === id ? saved : b)));
      return saved;
    } catch {
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, ...updates } : b)));
    }
  };

  // User actions
  const updateUser = async (id, updates) => {
    try {
      const saved = await api.updateUser(id, updates);
      setUsers((prev) => prev.map((u) => (u._id === id ? saved : u)));
      return saved;
    } catch {
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, ...updates } : u)));
    }
  };

  // Offer actions
  const addOffer = (offer) => {
    setOffers((prev) => [{ id: `off-${Date.now()}`, active: true, ...offer }, ...prev]);
  };
  const toggleOffer = (id) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
  };
  const deleteOffer = (id) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
  };

  // Review actions
  const replyToReview = (id, reply) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply } : r)));
  };

  // Notification actions
  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <DataContext.Provider
      value={{
        turfs,
        bookings,
        users,
        offers,
        reviews,
        notifications,
        backendConnected,
        syncFromBackend,
        addTurf,
        updateTurf,
        deactivateTurf,
        addBooking,
        updateBooking,
        updateUser,
        addOffer,
        toggleOffer,
        deleteOffer,
        replyToReview,
        markAllNotificationsRead
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
