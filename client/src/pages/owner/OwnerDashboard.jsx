import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { CalendarPlus, CalendarDays, CheckCircle2, XCircle, Star } from 'lucide-react';

export default function OwnerDashboard() {
  const { activeTurf } = useOutletContext();
  const { bookings, reviews } = useData();
  const today = new Date().toISOString().split('T')[0];

  const turfBookings = bookings.filter((b) => !activeTurf || b.turfId === activeTurf._id);
  const turfReviews = reviews.filter((r) => !activeTurf || r.turfId === activeTurf._id);
  const todaysBookings = turfBookings.filter((b) => b.date === today && b.bookingStatus !== 'Cancelled');
  const todaysRevenue = todaysBookings.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const upcomingCount = turfBookings.filter((b) => b.date >= today && b.bookingStatus !== 'Cancelled').length;

  const recentActivity = [
    ...turfBookings.slice(0, 4).map((b) => ({
      id: `act-b-${b._id}`,
      type: b.bookingStatus === 'Cancelled' ? 'cancelled' : 'booking',
      text:
        b.bookingStatus === 'Cancelled'
          ? `${b.customerName} cancelled slot on ${b.date} (${b.time}).`
          : `${b.customerName} booked ${b.date} (${b.time}) — ₹${b.price}.`
    })),
    ...turfReviews.slice(0, 2).map((r) => ({
      id: `act-r-${r.id}`,
      type: 'review',
      text: `${r.author} posted a ${r.rating}-star review: "${r.comment.slice(0, 60)}"`
    }))
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Today’s Bookings</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">{todaysBookings.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Upcoming Confirmed</p>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">{upcomingCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Today’s Revenue</p>
          <p className="text-3xl font-extrabold text-indigo-700 mt-2">₹{todaysRevenue}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-xs border flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
          <p className="text-xs text-gray-500">Manage bookings or schedule maintenance for {activeTurf?.name}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/owner/calendar"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <CalendarPlus className="w-4 h-4" /> Create New Booking
          </Link>
          <Link
            to="/owner/calendar"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800"
          >
            <CalendarDays className="w-4 h-4" /> View Full Calendar
          </Link>
        </div>
      </div>

      {/* Recent Bookings & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Upcoming Bookings</h2>
          {turfBookings.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No bookings yet for this turf.</p>
          ) : (
            <ul className="divide-y">
              {turfBookings.slice(0, 6).map((b) => (
                <li key={b._id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{b.customerName}</p>
                    <p className="text-xs text-gray-500">{b.date} • {b.time}</p>
                  </div>
                  <span className="font-bold text-emerald-700">₹{b.price}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No recent activity for this turf yet.</p>
          ) : (
            <ul className="space-y-4 text-sm text-gray-700">
              {recentActivity.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  {item.type === 'cancelled' ? (
                    <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  ) : item.type === 'review' ? (
                    <Star className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
