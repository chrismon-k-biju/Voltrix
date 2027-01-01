import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { isFirebaseConfigured, secondaryAuth } from '../firebase';
import { firebaseService } from '../services/firebaseService';
import { isSlotBlocked } from '../utils/slots';
import { validateStrongPassword } from '../utils/validation';

const DataContext = createContext(null);

const SEED_TURFS = [
  {
    _id: 'turf-1',
    ownerId: 'demo-owner',
    ownerEmail: 'owner@voltrix.com',
    name: 'Central Arena - 5s Football',
    location: 'Alappuzha, Kerala',
    type: 'Football',
    surfaceType: 'Artificial',
    pitches: ['Pitch A - 5s Football', 'Pitch B - 7s Football'],
    locationPin: 'https://maps.google.com/?q=Alappuzha+Kerala',
    cancellationPolicyHours: 6,
    floodlightCharge: 200,
    description: 'FIFA-approved synthetic turf with high-mast floodlights and changing rooms.',
    amenities: ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms'],
    photos: ['/images/download-1.jpeg'],
    slotDuration: 60,
    operatingHours: { open: '06:00', close: '22:00' },
    standardRate: 1200,
    basePrice: 1200,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '18:00', endTime: '22:00', rate: 1600 },
    blockedDates: [],
    blockedSlots: {},
    approvalStatus: 'Approved',
    featured: true,
    verificationInfo: { documentRef: 'KL-ALP-2025-001', bankUpi: 'centralarena@okaxis' },
    status: 'Active'
  },
  {
    _id: 'turf-2',
    ownerId: 'demo-owner',
    ownerEmail: 'owner@voltrix.com',
    name: 'North End Cricket Nets',
    location: 'Ernakulam, Kerala',
    type: 'Cricket, Football',
    surfaceType: 'Artificial',
    pitches: ['Box Cricket Arena', '5s Turf Pitch'],
    locationPin: 'https://maps.google.com/?q=Ernakulam+Kerala',
    cancellationPolicyHours: 4,
    floodlightCharge: 150,
    description: 'Professional grade box cricket & multi-sport arena with spectator seating.',
    amenities: ['Parking', 'Drinking Water', 'Cafeteria', 'Floodlights'],
    photos: ['/images/download-3.jpeg'],
    slotDuration: 60,
    operatingHours: { open: '06:00', close: '22:00' },
    standardRate: 1000,
    basePrice: 1000,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '17:00', endTime: '21:00', rate: 1300 },
    blockedDates: [],
    blockedSlots: {},
    approvalStatus: 'Approved',
    featured: true,
    verificationInfo: { documentRef: 'KL-EKM-2025-014', bankUpi: 'northend@okhdfcbank' },
    status: 'Active'
  },
  {
    _id: 'turf-3',
    ownerId: 'u-3',
    ownerEmail: 'justin@voltrix.com',
    name: 'Greenfield Sports Arena',
    location: 'Calicut, Kerala',
    type: 'Football, Tennis',
    surfaceType: 'Natural',
    pitches: ['Main Natural Grass 7s', 'Clay Tennis Court'],
    locationPin: 'https://maps.google.com/?q=Kozhikode+Kerala',
    cancellationPolicyHours: 12,
    floodlightCharge: 100,
    description: 'Well-maintained natural grass and synthetic turfs ideal for evening leagues and practice.',
    amenities: ['Parking', 'Shower', 'Floodlights', 'Washrooms'],
    photos: ['/images/turf-life.jpeg'],
    slotDuration: 60,
    operatingHours: { open: '06:00', close: '22:00' },
    standardRate: 900,
    basePrice: 900,
    peakPricingRule: { days: ['Sat', 'Sun'], startTime: '18:00', endTime: '22:00', rate: 1200 },
    blockedDates: [],
    blockedSlots: {},
    approvalStatus: 'Approved',
    featured: false,
    verificationInfo: { documentRef: 'KL-CLT-2025-029', bankUpi: 'greenfield@oksbi' },
    status: 'Active'
  },
  {
    _id: 'turf-4',
    ownerId: 'u-3',
    ownerEmail: 'justin@voltrix.com',
    name: 'Riverside Badminton & Basketball Hub',
    location: 'Trivandrum, Kerala',
    type: 'Badminton, Basketball',
    surfaceType: 'Artificial',
    pitches: ['Indoor Court 1', 'Indoor Court 2'],
    locationPin: 'https://maps.google.com/?q=Thiruvananthapuram+Kerala',
    cancellationPolicyHours: 4,
    floodlightCharge: 0,
    description: 'Indoor cushioned wooden courts with tournament-grade lighting and ventilation.',
    amenities: ['Indoor', 'Parking', 'Locker Room', 'Drinking Water', 'Washrooms'],
    photos: ['/images/top-badminton-2024.jpeg'],
    slotDuration: 60,
    operatingHours: { open: '06:00', close: '22:00' },
    standardRate: 700,
    basePrice: 700,
    peakPricingRule: { days: ['Fri', 'Sat', 'Sun'], startTime: '17:00', endTime: '21:00', rate: 950 },
    blockedDates: [],
    blockedSlots: {},
    approvalStatus: 'Approved',
    featured: false,
    verificationInfo: { documentRef: 'KL-TVM-2025-088', bankUpi: 'riverside@okicici' },
    status: 'Active'
  }
];

const TODAY = new Date().toISOString().split('T')[0];
const YESTERDAY = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const SEED_BOOKINGS = [
  {
    _id: 'bk-1001',
    userId: 'demo-user',
    turfId: 'turf-1',
    turfName: 'Central Arena - 5s Football',
    pitchName: 'Pitch A - 5s Football',
    customerName: 'Alex Player',
    customerPhone: '9876543212',
    date: TODAY,
    time: '18:00 - 19:00',
    slots: ['18:00 - 19:00'],
    price: 1400,
    amountPaid: 1400,
    balanceDue: 0,
    paymentType: 'Full',
    offerCode: 'WELCOME10',
    bookingStatus: 'Confirmed',
    checkInStatus: 'Pending',
    paymentStatus: 'Paid',
    refundStatus: 'None',
    settled: false,
    qrCode: 'VTX-BK1001',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'bk-1002',
    userId: 'u-2',
    turfId: 'turf-2',
    turfName: 'North End Cricket Nets',
    pitchName: 'Box Cricket Arena',
    customerName: 'Priya Nair',
    customerPhone: '9847123456',
    date: TODAY,
    time: '19:00 - 20:00',
    slots: ['19:00 - 20:00'],
    price: 1150,
    amountPaid: 345,
    balanceDue: 805,
    paymentType: 'Advance',
    offerCode: '',
    bookingStatus: 'Confirmed',
    checkInStatus: 'Checked In',
    paymentStatus: 'Advance Paid',
    refundStatus: 'None',
    settled: false,
    qrCode: 'VTX-BK1002',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'bk-1003',
    userId: 'demo-user',
    turfId: 'turf-3',
    turfName: 'Greenfield Sports Arena',
    pitchName: 'Main Natural Grass 7s',
    customerName: 'Alex Player',
    customerPhone: '9876543212',
    date: YESTERDAY,
    time: '20:00 - 21:00',
    slots: ['20:00 - 21:00'],
    price: 1000,
    amountPaid: 1000,
    balanceDue: 0,
    paymentType: 'Full',
    offerCode: '',
    bookingStatus: 'Completed',
    checkInStatus: 'Completed',
    paymentStatus: 'Paid',
    refundStatus: 'None',
    settled: true,
    qrCode: 'VTX-BK1003',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

const SEED_USERS = [
  { _id: 'u-1', name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210', role: 'user', status: 'Active', createdAt: '2025-10-12' },
  { _id: 'u-2', name: 'Priya Nair', email: 'priya@example.com', phone: '9847123456', role: 'user', status: 'Active', createdAt: '2025-10-15' },
  { _id: 'demo-user', name: 'Alex Player', email: 'user@voltrix.com', phone: '9876543212', role: 'user', status: 'Active', createdAt: '2025-10-18' },
  { _id: 'demo-owner', name: 'Turf Owner', email: 'owner@voltrix.com', phone: '9876543211', role: 'owner', status: 'Active', commissionOverride: null, createdAt: '2025-09-20' },
  { _id: 'u-3', name: 'Justin Varghese', email: 'justin@voltrix.com', phone: '9895123456', role: 'owner', status: 'Active', commissionOverride: { type: 'percent', value: 8 }, createdAt: '2025-09-20' },
  { _id: 'demo-admin', name: 'Admin User', email: 'admin@voltrix.com', phone: '9876543200', role: 'admin', status: 'Active', createdAt: '2025-08-01' }
];

const SEED_OFFERS = [
  { id: 'off-1', code: 'VOLTRIX10', discountPercent: 10, description: '10% off on all weekday turf bookings', active: true, expiry: '2026-12-31' },
  { id: 'off-2', code: 'WEEKEND20', discountPercent: 20, description: '20% off for weekend morning slots', active: true, expiry: '2026-12-31' },
  { id: 'off-3', code: 'FIRSTGAME', discountPercent: 15, description: '15% off on your first booking', active: true, expiry: '2026-12-31' }
];

const SEED_REVIEWS = [
  { id: 'rev-1', turfId: 'turf-1', turfName: 'Central Arena - 5s Football', author: 'Priya Vardhan', rating: 5, comment: 'Spotless turf and bright floodlights! Smooth booking experience.', date: '2026-12-20', reply: 'Thank you Priya! Hope to see your team again soon.', flagged: false },
  { id: 'rev-2', turfId: 'turf-2', turfName: 'North End Cricket Nets', author: 'Justin Varghese', rating: 4, comment: 'Great nets and easy parking. Water dispenser was super handy.', date: '2026-12-22', reply: '', flagged: false },
  { id: 'rev-3', turfId: 'turf-1', turfName: 'Central Arena - 5s Football', author: 'Muhammed Afreen', rating: 5, comment: 'Booked during lunch break and got instant confirmation. 10/10!', date: '2026-12-26', reply: '', flagged: false }
];

const SEED_NOTIFICATIONS = [
  { id: 'n-1', audience: 'all', title: 'New Booking Confirmed', message: 'Alex Player booked Central Arena (18:00 - 19:00).', time: '10 mins ago', type: 'booking', read: false },
  { id: 'n-2', audience: 'admin', title: 'Verification Reminder', message: 'Check newly submitted turf documents before publishing.', time: '2 hours ago', type: 'turf', read: false },
  { id: 'n-3', audience: 'user', title: 'Upcoming Match Reminder', message: 'Your slot at Central Arena starts at 18:00 today. Bring your QR pass!', time: '30 mins ago', type: 'reminder', read: false }
];

const SEED_DISPUTES = [
  {
    id: 'dsp-1',
    bookingId: 'bk-1002',
    turfId: 'turf-2',
    turfName: 'North End Cricket Nets',
    raisedBy: 'Turf Owner',
    type: 'Rain Cancellation',
    description: 'Heavy rain flooded the pitch 30 minutes before slot time; requesting admin refund override.',
    status: 'Open',
    resolutionNote: '',
    createdAt: TODAY
  }
];

const SEED_AUDIT_LOGS = [
  {
    id: 'log-1',
    actor: 'Admin User',
    action: 'Approved Venue',
    target: 'Central Arena - 5s Football',
    details: 'Verified ownership docs and bank UPI.',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

const DEFAULT_ADMIN_SETTINGS = {
  platformName: 'VolTrix Turf Booking',
  commissionRate: 10,
  commissionType: 'percent',
  supportEmail: 'support@voltrix.com',
  autoApproveTurfs: false,
  defaultCancellationHours: 6,
  sportCategories: ['Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball', 'Volleyball'],
  cities: ['Alappuzha, Kerala', 'Ernakulam, Kerala', 'Calicut, Kerala', 'Trivandrum, Kerala', 'Kochi, Kerala', 'Thrissur, Kerala']
};

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }) {
  const [turfs, setTurfs] = useState(() => {
    if (isFirebaseConfigured) return [];
    const loaded = loadLS('voltrix_turfs_v2', SEED_TURFS);
    const seedOwnerMap = Object.fromEntries(
      SEED_TURFS.map((t) => [t._id, { ownerId: t.ownerId, ownerEmail: t.ownerEmail }])
    );
    return loaded.map((t) =>
      !t.ownerId && seedOwnerMap[t._id] ? { ...t, ...seedOwnerMap[t._id] } : t
    );
  });
  const [bookings, setBookings] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_bookings_v2', SEED_BOOKINGS)));
  const [users, setUsers] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_users_v2', SEED_USERS)));
  const [offers, setOffers] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_offers', SEED_OFFERS)));
  const [reviews, setReviews] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_reviews_v2', SEED_REVIEWS)));
  const [notifications, setNotifications] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_notifications_v2', SEED_NOTIFICATIONS)));
  const [favorites, setFavorites] = useState(() => (isFirebaseConfigured ? {} : loadLS('voltrix_favorites', {})));
  const [disputes, setDisputes] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_disputes', SEED_DISPUTES)));
  const [feedbacks, setFeedbacks] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_feedbacks', [])));
  const [auditLogs, setAuditLogs] = useState(() => (isFirebaseConfigured ? [] : loadLS('voltrix_audit_logs', SEED_AUDIT_LOGS)));
  const [localSettledIds, setLocalSettledIds] = useState(() => loadLS('voltrix_settled_bookings', ['bk-1003']));
  const [adminSettings, setAdminSettings] = useState(() => ({
    ...DEFAULT_ADMIN_SETTINGS,
    ...(isFirebaseConfigured ? {} : loadLS('voltrix_admin_settings', DEFAULT_ADMIN_SETTINGS))
  }));
  const [backendConnected, setBackendConnected] = useState(isFirebaseConfigured);

  // Live Firestore subscriptions when Firebase is configured
  useEffect(() => {
    if (!firebaseService.isReady()) return;

    firebaseService
      .seedIfEmpty({
        turfs: SEED_TURFS,
        offers: SEED_OFFERS,
        settings: DEFAULT_ADMIN_SETTINGS
      })
      .catch((err) => console.error('Firestore seed error:', err));

    const unsubs = [
      firebaseService.subscribeCollection('turfs', (data) => {
        setTurfs(data);
        setBackendConnected(true);
      }),
      firebaseService.subscribeCollection('bookings', (data) => {
        setBookings(
          [...data].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        );
      }),
      firebaseService.subscribeCollection('users', (data) => setUsers(data)),
      firebaseService.subscribeCollection('offers', (data) => setOffers(data)),
      firebaseService.subscribeCollection('reviews', (data) => setReviews(data)),
      firebaseService.subscribeCollection('notifications', (data) => {
        setNotifications(
          [...data].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        );
      }),
      firebaseService.subscribeCollection('disputes', (data) => setDisputes(data)),
      firebaseService.subscribeCollection('feedbacks', (data) => {
        setFeedbacks(
          [...data].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        );
      }),
      firebaseService.subscribeCollection('auditLogs', (data) => {
        setAuditLogs(
          [...data].sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')))
        );
      }),
      firebaseService.subscribeCollection('favorites', (docs) => {
        const map = {};
        docs.forEach((d) => {
          map[d.id] = Array.isArray(d.turfIds) ? d.turfIds : [];
        });
        setFavorites(map);
      }),
      firebaseService.subscribeDoc('settings', 'platform', (docData) => {
        if (docData) setAdminSettings({ ...DEFAULT_ADMIN_SETTINGS, ...docData });
      })
    ];

    return () => unsubs.forEach((u) => u && u());
  }, []);

  // LocalStorage persistence ONLY when running without Firebase configured
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_turfs_v2', JSON.stringify(turfs)); }, [turfs]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_bookings_v2', JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_users_v2', JSON.stringify(users)); }, [users]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_offers', JSON.stringify(offers)); }, [offers]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_reviews_v2', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_notifications_v2', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_disputes', JSON.stringify(disputes)); }, [disputes]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_feedbacks', JSON.stringify(feedbacks)); }, [feedbacks]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_audit_logs', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_settled_bookings', JSON.stringify(localSettledIds)); }, [localSettledIds]);
  useEffect(() => { if (!isFirebaseConfigured) localStorage.setItem('voltrix_admin_settings', JSON.stringify(adminSettings)); }, [adminSettings]);

  const settledBookingIds = useMemo(() => {
    if (isFirebaseConfigured) {
      return bookings.filter((b) => b.settled).map((b) => b._id);
    }
    return localSettledIds;
  }, [bookings, localSettledIds]);

  const syncFromBackend = useCallback(async () => {
    // Firestore uses live onSnapshot listeners automatically
  }, []);

  const pushNotification = async (notif) => {
    const payload = {
      time: 'Just now',
      read: false,
      audience: 'all',
      createdAt: new Date().toISOString(),
      ...notif
    };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('notifications', payload);
    } else {
      setNotifications((prev) => [{ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...payload }, ...prev]);
    }
  };

  const logAdminAction = async (action, target, details = '', actor = 'Admin User') => {
    const payload = {
      actor,
      action,
      target,
      details,
      timestamp: new Date().toISOString()
    };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('auditLogs', payload);
    } else {
      setAuditLogs((prev) => [{ id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...payload }, ...prev]);
    }
  };

  const calculateCommission = (booking) => {
    const gross = Number(booking?.price) || 0;
    const turf = turfs.find((t) => t._id === booking?.turfId);
    const owner = users.find((u) => u._id === turf?.ownerId);
    if (owner?.commissionOverride?.value != null) {
      const { type, value } = owner.commissionOverride;
      return type === 'flat' ? Math.min(gross, Number(value)) : Math.round((gross * Number(value)) / 100);
    }
    const rate = Number(adminSettings.commissionRate ?? 10);
    return adminSettings.commissionType === 'flat'
      ? Math.min(gross, rate)
      : Math.round((gross * rate) / 100);
  };

  // Turf actions
  const addTurf = async (turfData) => {
    const approvalStatus = turfData.approvalStatus || (adminSettings.autoApproveTurfs ? 'Approved' : 'Pending');
    const payload = {
      surfaceType: 'Artificial',
      pitches: ['Main Pitch'],
      cancellationPolicyHours: adminSettings.defaultCancellationHours || 6,
      floodlightCharge: 0,
      operatingHours: { open: '06:00', close: '22:00' },
      slotDuration: 60,
      blockedDates: [],
      blockedSlots: {},
      featured: false,
      approvalStatus,
      status: approvalStatus === 'Approved' ? 'Active' : 'Inactive',
      createdAt: new Date().toISOString(),
      ...turfData
    };

    let saved;
    if (firebaseService.isReady()) {
      saved = await firebaseService.createItem('turfs', payload);
    } else {
      saved = { _id: `turf-${Date.now()}`, ...payload };
      setTurfs((prev) => [saved, ...prev]);
    }

    await pushNotification({
      audience: 'admin',
      type: 'turf',
      title: approvalStatus === 'Pending' ? 'New Turf Pending Verification' : 'New Turf Listed',
      message: `${saved.name} (${saved.location}) was submitted.`
    });
    return saved;
  };

  const updateTurf = async (id, updates) => {
    if (firebaseService.isReady()) {
      return await firebaseService.updateItem('turfs', id, updates);
    }
    setTurfs((prev) => prev.map((t) => (t._id === id ? { ...t, ...updates } : t)));
  };

  const deactivateTurf = async (id) => {
    await updateTurf(id, { status: 'Inactive' });
  };

  const toggleSlotBlock = async (turfId, dateStr, slot, reason = 'Maintenance') => {
    const turf = turfs.find((t) => t._id === turfId);
    if (!turf) return;
    const currentMap = { ...(turf.blockedSlots || {}) };
    const dayList = [...(currentMap[dateStr] || [])];
    const existsIdx = dayList.findIndex((e) => (typeof e === 'string' ? e === slot : e.slot === slot));
    if (existsIdx >= 0) {
      dayList.splice(existsIdx, 1);
    } else {
      dayList.push({ slot, reason });
    }
    currentMap[dateStr] = dayList;
    await updateTurf(turfId, { blockedSlots: currentMap });
  };

  // Booking actions
  const addBooking = async (bookingData) => {
    const targetTurf = turfs.find((t) => t._id === bookingData.turfId);
    const requestedSlots = Array.isArray(bookingData.slots) && bookingData.slots.length > 0
      ? bookingData.slots
      : [bookingData.time];

    if (targetTurf?.blockedDates?.includes(bookingData.date)) {
      throw new Error('This turf is blocked/closed on the selected date.');
    }

    for (const s of requestedSlots) {
      if (isSlotBlocked(targetTurf, bookingData.date, s)) {
        throw new Error(`Slot ${s} is blocked by the turf owner.`);
      }
      const alreadyBooked = bookings.some((b) => {
        if (b.turfId !== bookingData.turfId || b.date !== bookingData.date || b.bookingStatus === 'Cancelled') {
          return false;
        }
        if (bookingData.pitchName && b.pitchName && b.pitchName !== bookingData.pitchName) {
          return false;
        }
        const existingSlots = Array.isArray(b.slots) && b.slots.length > 0 ? b.slots : [b.time];
        return existingSlots.includes(s);
      });
      if (alreadyBooked) {
        throw new Error(`Slot ${s} is already booked. Please choose another slot.`);
      }
    }

    const enriched = {
      bookingStatus: 'Confirmed',
      checkInStatus: 'Pending',
      paymentType: 'Full',
      amountPaid: bookingData.price,
      balanceDue: 0,
      paymentStatus: 'Paid',
      refundStatus: 'None',
      settled: false,
      slots: requestedSlots,
      time: requestedSlots.join(', '),
      qrCode: `VTX-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      ...bookingData
    };

    let saved;
    if (firebaseService.isReady()) {
      saved = await firebaseService.createItem('bookings', enriched);
    } else {
      saved = { _id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, ...enriched };
      setBookings((prev) => [saved, ...prev]);
    }

    await pushNotification({
      audience: 'all',
      type: 'booking',
      title: 'Booking Confirmed',
      message: `${saved.customerName} booked ${saved.turfName} (${saved.date} • ${saved.time}).`
    });
    return saved;
  };

  const updateBooking = async (id, updates) => {
    if (firebaseService.isReady()) {
      return await firebaseService.updateItem('bookings', id, updates);
    }
    setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, ...updates } : b)));
  };

  const cancelBooking = async (booking) => {
    const turf = turfs.find((t) => t._id === booking.turfId);
    const policyHrs = turf?.cancellationPolicyHours ?? adminSettings.defaultCancellationHours ?? 6;
    const firstSlot = (Array.isArray(booking.slots) ? booking.slots[0] : booking.time) || '06:00 - 07:00';
    const startTime = firstSlot.split('-')[0].trim();
    const slotDateTime = new Date(`${booking.date}T${startTime}:00`);
    const hoursUntil = (slotDateTime.getTime() - Date.now()) / 3600000;
    const eligibleForRefund = Number.isNaN(hoursUntil) || hoursUntil >= policyHrs;

    await updateBooking(booking._id, {
      bookingStatus: 'Cancelled',
      paymentStatus: eligibleForRefund ? 'Refunded' : booking.paymentStatus,
      refundStatus: eligibleForRefund ? 'Refund Initiated (100%)' : `Non-refundable (within ${policyHrs}h policy)`
    });

    await pushNotification({
      audience: 'all',
      type: 'cancellation',
      title: 'Booking Cancelled',
      message: `${booking.turfName} (${booking.date}) cancelled. ${eligibleForRefund ? 'Full refund initiated.' : 'Outside refund window.'}`
    });
    return eligibleForRefund;
  };

  const rescheduleBooking = async (bookingId, newDate, newSlot) => {
    const booking = bookings.find((b) => b._id === bookingId);
    if (!booking) throw new Error('Booking not found.');
    const targetTurf = turfs.find((t) => t._id === booking.turfId);
    if (targetTurf?.blockedDates?.includes(newDate) || isSlotBlocked(targetTurf, newDate, newSlot)) {
      throw new Error('Selected slot is blocked.');
    }
    const conflict = bookings.some((b) => {
      if (b._id === bookingId || b.turfId !== booking.turfId || b.date !== newDate || b.bookingStatus === 'Cancelled') {
        return false;
      }
      const existingSlots = Array.isArray(b.slots) && b.slots.length > 0 ? b.slots : [b.time];
      return existingSlots.includes(newSlot);
    });
    if (conflict) throw new Error('That slot is already booked. Pick another time.');

    await updateBooking(bookingId, { date: newDate, time: newSlot, slots: [newSlot] });
    await pushNotification({
      audience: 'user',
      type: 'booking',
      title: 'Booking Rescheduled',
      message: `${booking.turfName} moved to ${newDate} (${newSlot}).`
    });
  };

  // User actions (including Admin creating a new Owner or Admin account without logging out)
  const createUserAccount = async ({ name, email, phone, password, role = 'owner' }) => {
    const pwdErr = validateStrongPassword(password);
    if (pwdErr) throw new Error(pwdErr);
    const normalizedEmail = email.trim().toLowerCase();
    const roleLabel = role === 'admin' ? 'Admin' : role === 'owner' ? 'Owner' : 'User';

    if (firebaseService.isReady() && secondaryAuth) {
      try {
        const cred = await createUserWithEmailAndPassword(secondaryAuth, normalizedEmail, password);
        const profile = await firebaseService.setItem('users', cred.user.uid, {
          name: name.trim(),
          email: normalizedEmail,
          phone: phone.trim(),
          role,
          status: 'Active',
          createdAt: new Date().toISOString()
        });
        await signOut(secondaryAuth);
        await logAdminAction(`Created ${roleLabel} Account`, normalizedEmail, `Created ${role} account for ${name.trim()}`);
        return profile;
      } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/email-already-in-use') throw new Error('An account with this email already exists.');
        if (code === 'auth/weak-password') throw new Error('Password must be at least 6 characters.');
        if (code === 'auth/invalid-email') throw new Error('Please enter a valid email address.');
        throw new Error(err?.message || `Failed to create ${roleLabel.toLowerCase()} account.`);
      }
    }

    const localUsers = loadLS('voltrix_local_users', []);
    if (
      users.some((u) => u.email?.toLowerCase() === normalizedEmail) ||
      localUsers.some((u) => u.email?.toLowerCase() === normalizedEmail)
    ) {
      throw new Error('An account with this email already exists.');
    }
    const createdUser = {
      _id: `${role}-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role,
      status: 'Active',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(
      'voltrix_local_users',
      JSON.stringify([{ ...createdUser, password }, ...localUsers.filter((u) => u.email?.toLowerCase() !== normalizedEmail)])
    );
    setUsers((prev) => [createdUser, ...prev.filter((u) => u.email?.toLowerCase() !== normalizedEmail)]);
    await logAdminAction(`Created ${roleLabel} Account`, normalizedEmail, `Created ${role} account for ${name.trim()}`);
    return createdUser;
  };

  const updateUser = async (id, updates) => {
    if (firebaseService.isReady()) {
      return await firebaseService.setItem('users', id, updates);
    }
    setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, ...updates } : u)));
  };

  // Favorites
  const toggleFavorite = async (userId, turfId) => {
    if (!userId) return;
    const list = favorites[userId] || [];
    const next = list.includes(turfId) ? list.filter((id) => id !== turfId) : [...list, turfId];
    if (firebaseService.isReady()) {
      await firebaseService.setItem('favorites', userId, { turfIds: next });
    } else {
      setFavorites((prev) => ({ ...prev, [userId]: next }));
    }
  };

  // Offer actions
  const addOffer = async (offer) => {
    const payload = { active: true, ...offer };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('offers', payload);
    } else {
      setOffers((prev) => [{ id: `off-${Date.now()}`, ...payload }, ...prev]);
    }
  };

  const toggleOffer = async (id) => {
    const target = offers.find((o) => o.id === id);
    if (!target) return;
    if (firebaseService.isReady()) {
      await firebaseService.updateItem('offers', id, { active: !target.active });
    } else {
      setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
    }
  };

  const deleteOffer = async (id) => {
    if (firebaseService.isReady()) {
      await firebaseService.deleteItem('offers', id);
    } else {
      setOffers((prev) => prev.filter((o) => o.id !== id));
    }
  };

  // Review actions
  const addReview = async (review) => {
    const payload = { date: new Date().toISOString().split('T')[0], reply: '', flagged: false, ...review };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('reviews', payload);
    } else {
      setReviews((prev) => [{ id: `rev-${Date.now()}`, ...payload }, ...prev]);
    }
  };

  const replyToReview = async (id, reply) => {
    if (firebaseService.isReady()) {
      await firebaseService.updateItem('reviews', id, { reply });
    } else {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply } : r)));
    }
  };

  const flagReview = async (id) => {
    if (firebaseService.isReady()) {
      await firebaseService.updateItem('reviews', id, { flagged: true });
    } else {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, flagged: true } : r)));
    }
  };

  const deleteReview = async (id) => {
    const rev = reviews.find((r) => r.id === id);
    if (firebaseService.isReady()) {
      await firebaseService.deleteItem('reviews', id);
    } else {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
    if (rev) await logAdminAction('Removed Review', rev.turfName, `Removed review by ${rev.author}`);
  };

  // Dispute actions
  const addDispute = async (dispute) => {
    const item = {
      status: 'Open',
      resolutionNote: '',
      createdAt: new Date().toISOString().split('T')[0],
      ...dispute
    };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('disputes', item);
    } else {
      setDisputes((prev) => [{ id: `dsp-${Date.now()}`, ...item }, ...prev]);
    }
    await pushNotification({
      audience: 'admin',
      type: 'dispute',
      title: `New Dispute: ${item.type}`,
      message: `${item.raisedBy} flagged ${item.turfName}.`
    });
  };

  const resolveDispute = async (id, resolutionNote, issueRefund = false) => {
    const target = disputes.find((d) => d.id === id);
    if (firebaseService.isReady()) {
      await firebaseService.updateItem('disputes', id, { status: 'Resolved', resolutionNote });
    } else {
      setDisputes((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: 'Resolved', resolutionNote } : d))
      );
    }
    if (issueRefund && target?.bookingId) {
      await updateBooking(target.bookingId, {
        bookingStatus: 'Cancelled',
        paymentStatus: 'Refunded',
        refundStatus: 'Admin Refund Override Issued'
      });
    }
    await logAdminAction(
      issueRefund ? 'Resolved Dispute + Refund' : 'Resolved Dispute',
      target?.turfName || id,
      resolutionNote
    );
  };

  // Feedback actions (HomePage contact/feedback form -> Firestore)
  const addFeedback = async ({ name, email, message }) => {
    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      createdAt: new Date().toISOString()
    };
    if (firebaseService.isReady()) {
      await firebaseService.createItem('feedbacks', payload);
    } else {
      setFeedbacks((prev) => [{ id: `fb-${Date.now()}`, ...payload }, ...prev]);
    }
    try {
      await pushNotification({
        audience: 'admin',
        type: 'feedback',
        title: 'New User Feedback',
        message: `${payload.name}: "${payload.message.slice(0, 80)}"`
      });
    } catch {
      // Guest feedback still succeeds even when notifications require authentication
    }
  };

  const deleteFeedback = async (id) => {
    if (firebaseService.isReady()) {
      await firebaseService.deleteItem('feedbacks', id);
    } else {
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    }
  };

  // Settlements
  const markBookingSettled = async (bookingId) => {
    if (firebaseService.isReady()) {
      await firebaseService.updateItem('bookings', bookingId, { settled: true });
    } else {
      setLocalSettledIds((prev) => (prev.includes(bookingId) ? prev : [...prev, bookingId]));
    }
    await logAdminAction('Settled Owner Payout', bookingId, 'Marked payout as settled');
  };

  // Notification actions
  const markAllNotificationsRead = async () => {
    if (firebaseService.isReady()) {
      const unread = notifications.filter((n) => !n.read);
      await Promise.all(unread.map((n) => firebaseService.updateItem('notifications', n.id, { read: true })));
    } else {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  // Admin settings actions
  const updateAdminSettings = async (updates) => {
    const next = { ...adminSettings, ...updates };
    if (firebaseService.isReady()) {
      await firebaseService.setItem('settings', 'platform', next);
    } else {
      setAdminSettings(next);
    }
    await logAdminAction('Updated Platform Config', 'Settings', Object.keys(updates).join(', '));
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
        favorites,
        disputes,
        feedbacks,
        auditLogs,
        settledBookingIds,
        adminSettings,
        backendConnected,
        syncFromBackend,
        calculateCommission,
        addTurf,
        updateTurf,
        deactivateTurf,
        toggleSlotBlock,
        addBooking,
        updateBooking,
        cancelBooking,
        rescheduleBooking,
        createUserAccount,
        updateUser,
        toggleFavorite,
        addOffer,
        toggleOffer,
        deleteOffer,
        addReview,
        replyToReview,
        flagReview,
        deleteReview,
        addDispute,
        resolveDispute,
        addFeedback,
        deleteFeedback,
        markBookingSettled,
        markAllNotificationsRead,
        updateAdminSettings,
        logAdminAction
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
