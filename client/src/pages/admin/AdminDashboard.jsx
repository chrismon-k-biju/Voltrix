import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { CalendarCheck, IndianRupee, TrendingUp, Trophy } from 'lucide-react';

export default function AdminDashboard() {
  const { turfs, bookings, users } = useData();
  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.bookingStatus !== 'Cancelled');
    const todaysBookings = confirmed.filter((b) => b.date === today);
    const todaysGross = todaysBookings.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    const monthlyGross = confirmed.reduce((sum, b) => sum + (Number(b.price) || 0), 0);

    const byTurf = {};
    confirmed.forEach((b) => {
      const key = b.turfName || 'Unknown Turf';
      byTurf[key] = (byTurf[key] || 0) + (Number(b.price) || 0) * 0.1;
    });
    const topTurfs = Object.entries(byTurf)
      .map(([name, commission]) => ({ name, commission }))
      .sort((a, b) => b.commission - a.commission);

    return {
      todaysCount: todaysBookings.length,
      todaysCommission: Math.round(todaysGross * 0.1),
      monthlyCommission: Math.round(monthlyGross * 0.1),
      totalTurfs: turfs.filter((t) => t.status !== 'Inactive').length,
      topTurfs
    };
  }, [bookings, turfs, today]);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/admin/bookings" className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="p-3 rounded-full bg-blue-100 text-blue-600"><CalendarCheck className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-gray-500">Today’s Bookings</p>
            <p className="text-2xl font-bold text-gray-900">{stats.todaysCount}</p>
          </div>
        </Link>

        <Link to="/admin/revenue" className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="p-3 rounded-full bg-emerald-100 text-emerald-600"><IndianRupee className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-gray-500">Today’s Revenue (10%)</p>
            <p className="text-2xl font-bold text-gray-900">₹{stats.todaysCommission}</p>
          </div>
        </Link>

        <Link to="/admin/revenue" className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="p-3 rounded-full bg-amber-100 text-amber-600"><TrendingUp className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-gray-500">Total Commission (10%)</p>
            <p className="text-2xl font-bold text-gray-900">₹{stats.monthlyCommission}</p>
          </div>
        </Link>

        <Link to="/admin/turfs" className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="p-3 rounded-full bg-purple-100 text-purple-600"><Trophy className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-gray-500">Active Turfs</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalTurfs}</p>
          </div>
        </Link>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-xs border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Top Earning Turfs (Platform 10% Commission)</h2>
          {stats.topTurfs.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No booking earnings yet.</p>
          ) : (
            <ol className="divide-y">
              {stats.topTurfs.map((t, idx) => (
                <li key={t.name} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 text-xs font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="font-medium text-gray-800">{t.name}</span>
                  </div>
                  <span className="font-bold text-emerald-700">₹{Math.round(t.commission)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-xs border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Quick Summary</h2>
            <Link to="/admin/users" className="text-xs font-semibold text-emerald-700 hover:underline">
              {users.length} Users
            </Link>
          </div>
          <div className="space-y-3">
            {bookings.slice(0, 5).map((b) => (
              <div key={b._id} className="p-3 rounded-lg bg-gray-50 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-gray-900">{b.customerName}</p>
                  <p className="text-xs text-gray-500">{b.turfName} • {b.time}</p>
                </div>
                <span className="font-bold text-emerald-700">₹{b.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
