import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  CalendarDays,
  Clock,
  User,
  Phone,
  Mail,
  QrCode,
  Download,
  Heart,
  Bell,
  Star,
  RefreshCw,
  X
} from 'lucide-react';
import { generateQrSvgDataUrl, downloadBookingReceipt, generateTimeSlots } from '../../utils/slots';

export default function ProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const {
    turfs,
    bookings,
    favorites,
    notifications,
    cancelBooking,
    rescheduleBooking,
    updateUser,
    addReview,
    toggleFavorite,
    markAllNotificationsRead
  } = useData();

  const [tab, setTab] = useState('upcoming'); // 'upcoming' | 'past' | 'favorites' | 'notifications'
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [qrBooking, setQrBooking] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', slot: '' });
  const [rescheduleError, setRescheduleError] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '' });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Sign In</h2>
          <p className="text-gray-500 mb-4">Sign in to view your profile, bookings, QR passes, and favorites.</p>
          <Link to="/login" className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold">
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const myBookings = bookings.filter((b) =>
    b.userId
      ? b.userId === user._id
      : b.customerPhone === user.phone || b.customerName?.toLowerCase() === user.name?.toLowerCase()
  );

  const upcomingBookings = myBookings.filter((b) => b.date >= today && b.bookingStatus !== 'Cancelled' && b.bookingStatus !== 'Completed');
  const pastBookings = myBookings.filter((b) => b.date < today || b.bookingStatus === 'Cancelled' || b.bookingStatus === 'Completed');
  const favTurfs = turfs.filter((t) => (favorites[user._id] || []).includes(t._id));
  const playerNotifs = notifications.filter((n) => n.audience === 'all' || n.audience === 'user');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updates = { name: form.name.trim(), phone: form.phone.trim() };
    updateCurrentUser(updates);
    if (user?._id) await updateUser(user._id, updates);
    setEditing(false);
  };

  const openReschedule = (booking) => {
    const turf = turfs.find((t) => t._id === booking.turfId);
    const slots = generateTimeSlots(turf);
    setRescheduleTarget(booking);
    setRescheduleForm({ date: booking.date, slot: slots[0] });
    setRescheduleError('');
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    setRescheduleError('');
    try {
      await rescheduleBooking(rescheduleTarget._id, rescheduleForm.date, rescheduleForm.slot);
      setRescheduleTarget(null);
    } catch (err) {
      setRescheduleError(err.message || 'Unable to reschedule.');
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTarget || !reviewForm.comment.trim()) return;
    addReview({
      turfId: reviewTarget.turfId,
      turfName: reviewTarget.turfName,
      author: user.name,
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment.trim()
    });
    setReviewTarget(null);
    setReviewForm({ rating: 5, comment: '' });
  };

  const renderBookingCard = (b, isPast = false) => (
    <div key={b._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-gray-900">{b.turfName}</h3>
          {b.pitchName && (
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-medium">
              {b.pitchName}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> {b.date}</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {b.time}</span>
          <span className="font-semibold text-gray-800">₹{b.price}</span>
          {b.balanceDue > 0 && (
            <span className="text-amber-700 font-semibold">Balance at venue: ₹{b.balanceDue}</span>
          )}
        </div>
        {b.refundStatus && b.refundStatus !== 'None' && (
          <p className="text-xs font-semibold text-indigo-700">Refund: {b.refundStatus}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            b.bookingStatus === 'Cancelled'
              ? 'bg-red-100 text-red-700'
              : b.bookingStatus === 'Completed'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {b.bookingStatus}
        </span>

        {b.bookingStatus !== 'Cancelled' && (
          <>
            <button
              onClick={() => setQrBooking(b)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" /> QR Pass
            </button>
            <button
              onClick={() => downloadBookingReceipt(b)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Receipt
            </button>
          </>
        )}

        {!isPast && b.bookingStatus === 'Confirmed' && (
          <>
            <button
              onClick={() => openReschedule(b)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reschedule
            </button>
            <button
              onClick={() => cancelBooking(b)}
              className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
            >
              Cancel
            </button>
          </>
        )}

        {isPast && b.bookingStatus !== 'Cancelled' && (
          <button
            onClick={() => setReviewTarget(b)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
          >
            <Star className="w-3.5 h-3.5" /> Rate & Review
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#0b3929] text-white flex items-center justify-center text-2xl font-bold">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{user.name}</h1>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 uppercase">
                  {user.role}
                </span>
              </div>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
            >
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Phone</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white text-sm font-semibold cursor-pointer">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
              <div className="flex items-center gap-2"><User className="w-4 h-4 text-emerald-600" /> {user.name}</div>
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-emerald-600" /> {user.email}</div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-600" /> {user.phone || 'Not provided'}</div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'upcoming', label: `Upcoming (${upcomingBookings.length})` },
            { id: 'past', label: `Past & Cancelled (${pastBookings.length})` },
            { id: 'favorites', label: `Favorites (${favTurfs.length})`, icon: Heart },
            { id: 'notifications', label: `Notifications (${playerNotifs.filter((n) => !n.read).length})`, icon: Bell }
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                tab === id
                  ? 'bg-[#0b3929] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-100">
          {tab === 'upcoming' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Upcoming Bookings</h2>
                <Link to="/venues" className="text-sm font-semibold text-emerald-700 hover:underline">+ Book Slot</Link>
              </div>
              {upcomingBookings.length === 0 ? (
                <p className="text-gray-500 text-center py-8 text-sm">No upcoming bookings yet.</p>
              ) : (
                <div className="divide-y">{upcomingBookings.map((b) => renderBookingCard(b, false))}</div>
              )}
            </>
          )}

          {tab === 'past' && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Past & Cancelled Bookings</h2>
              {pastBookings.length === 0 ? (
                <p className="text-gray-500 text-center py-8 text-sm">No past bookings yet.</p>
              ) : (
                <div className="divide-y">{pastBookings.map((b) => renderBookingCard(b, true))}</div>
              )}
            </>
          )}

          {tab === 'favorites' && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Saved Favorite Turfs</h2>
              {favTurfs.length === 0 ? (
                <p className="text-gray-500 text-center py-8 text-sm">
                  You haven’t saved any favorites yet. Tap the heart icon on any venue!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {favTurfs.map((t) => (
                    <div key={t._id} className="p-4 rounded-xl border flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.location} • ₹{t.standardRate}/hr</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/venues/${t._id}`} className="px-3 py-1.5 rounded-lg bg-[#0b3929] text-white text-xs font-semibold">
                          Book
                        </Link>
                        <button
                          onClick={() => toggleFavorite(user._id, t._id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'notifications' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Your Notifications</h2>
                <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
                  Mark all read
                </button>
              </div>
              <ul className="divide-y">
                {playerNotifs.map((n) => (
                  <li key={n.id} className={`py-3 px-2 rounded-lg ${n.read ? '' : 'bg-emerald-50/50'}`}>
                    <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{n.time}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>

      {/* QR Pass Modal */}
      {qrBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-900">Venue Check-in Pass</h3>
              <button onClick={() => setQrBooking(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <img
              src={generateQrSvgDataUrl(qrBooking.qrCode || qrBooking._id)}
              alt="QR Pass"
              className="w-44 h-44 mx-auto border rounded-xl p-2"
            />
            <p className="font-mono font-bold text-sm text-emerald-800 mt-3">{qrBooking.qrCode || qrBooking._id}</p>
            <p className="text-sm font-semibold mt-1">{qrBooking.turfName}</p>
            <p className="text-xs text-gray-500">{qrBooking.date} • {qrBooking.time}</p>
            <button
              onClick={() => downloadBookingReceipt(qrBooking)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0b3929] text-white text-sm font-semibold cursor-pointer"
            >
              Download Receipt
            </button>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900">Reschedule Booking</h3>
              <button onClick={() => setRescheduleTarget(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {rescheduleError && <p className="mb-3 p-2.5 rounded-lg bg-red-50 text-red-700 text-xs">{rescheduleError}</p>}
            <form onSubmit={handleRescheduleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">New Date</label>
                <input
                  type="date"
                  min={today}
                  required
                  value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">New Time Slot</label>
                <select
                  value={rescheduleForm.slot}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, slot: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-sm bg-white"
                >
                  {generateTimeSlots(turfs.find((t) => t._id === rescheduleTarget.turfId)).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0b3929] text-white text-sm font-semibold cursor-pointer">
                Confirm Reschedule
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-900">Rate {reviewTarget.turfName}</h3>
              <button onClick={() => setReviewTarget(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border text-sm bg-white"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows="3"
                required
                placeholder="Share your experience with pitch quality, lighting, amenities..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0b3929] text-white text-sm font-semibold cursor-pointer">
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
