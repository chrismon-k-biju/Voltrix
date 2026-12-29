import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CalendarDays, Clock, User, Phone, Mail } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const { bookings, updateBooking } = useData();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Sign In</h2>
          <p className="text-gray-500 mb-4">Sign in to view your profile and booking history.</p>
          <Link to="/login" className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold">
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const myBookings = bookings.filter(
    (b) =>
      b.customerPhone === user.phone ||
      b.customerName?.toLowerCase() === user.name?.toLowerCase()
  );

  const handleSave = (e) => {
    e.preventDefault();
    updateCurrentUser({ name: form.name, phone: form.phone });
    setEditing(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#0b3929] text-white flex items-center justify-center text-2xl font-bold">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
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
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2"><User className="w-4 h-4 text-emerald-600" /> {user.name}</div>
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-emerald-600" /> {user.email}</div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-600" /> {user.phone || 'Not provided'}</div>
            </div>
          )}
        </div>

        {/* Bookings History */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">My Bookings</h2>
            <Link to="/venues" className="text-sm font-semibold text-emerald-700 hover:underline">
              + Book New Slot
            </Link>
          </div>

          {myBookings.length === 0 ? (
            <p className="text-gray-500 text-center py-8">You haven’t booked any turfs yet.</p>
          ) : (
            <div className="divide-y">
              {myBookings.map((b) => (
                <div key={b._id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-gray-900">{b.turfName}</h3>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> {b.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {b.time}</span>
                      <span className="font-semibold text-gray-800">₹{b.price}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        b.bookingStatus === 'Cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {b.bookingStatus}
                    </span>
                    {b.bookingStatus !== 'Cancelled' && (
                      <button
                        onClick={() => updateBooking(b._id, { bookingStatus: 'Cancelled', paymentStatus: 'Refunded' })}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
