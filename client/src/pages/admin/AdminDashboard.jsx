import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { CalendarCheck, IndianRupee, TrendingUp, Trophy, Users, Percent, Clock, ShieldCheck } from 'lucide-react';

export default function AdminDashboard() {
  const { turfs, bookings, users, auditLogs, disputes, calculateCommission } = useData();
  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.bookingStatus !== 'Cancelled');
    const cancelled = bookings.filter((b) => b.bookingStatus === 'Cancelled');
    const todaysBookings = confirmed.filter((b) => b.date === today);
    const todaysCommission = todaysBookings.reduce((sum, b) => sum + calculateCommission(b), 0);
    const totalCommission = confirmed.reduce((sum, b) => sum + calculateCommission(b), 0);
    const cancellationRate = bookings.length > 0 ? Math.round((cancelled.length / bookings.length) * 100) : 0;
    const activeUsers = users.filter((u) => u.status !== 'Suspended').length;

    const byTurf = {};
    const byHour = {};
    confirmed.forEach((b) => {
      const key = b.turfName || 'Unknown Turf';
      byTurf[key] = (byTurf[key] || 0) + calculateCommission(b);
      const slotList = Array.isArray(b.slots) && b.slots.length > 0 ? b.slots : [b.time];
      slotList.forEach((s) => {
        if (s) byHour[s] = (byHour[s] || 0) + 1;
      });
    });

    const topTurfs = Object.entries(byTurf)
      .map(([name, commission]) => ({ name, commission }))
      .sort((a, b) => b.commission - a.commission);

    const peakHours = Object.entries(byHour)
      .map(([slot, count]) => ({ slot, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      todaysCount: todaysBookings.length,
      todaysCommission,
      totalCommission,
      totalTurfs: turfs.filter((t) => t.status !== 'Inactive').length,
      pendingTurfs: turfs.filter((t) => t.approvalStatus === 'Pending').length,
      openDisputes: disputes.filter((d) => d.status === 'Open').length,
      cancellationRate,
      activeUsers,
      topTurfs,
      peakHours
    };
  }, [bookings, turfs, users, disputes, today, calculateCommission]);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Link to="/admin/bookings" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-blue-100 text-blue-600"><CalendarCheck className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Today’s Bookings</p>
            <p className="text-xl font-bold text-gray-900">{stats.todaysCount}</p>
          </div>
        </Link>

        <Link to="/admin/revenue" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-600"><IndianRupee className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Today’s Fee</p>
            <p className="text-xl font-bold text-gray-900">₹{stats.todaysCommission}</p>
          </div>
        </Link>

        <Link to="/admin/revenue" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-amber-100 text-amber-600"><TrendingUp className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Total Commission</p>
            <p className="text-xl font-bold text-gray-900">₹{stats.totalCommission}</p>
          </div>
        </Link>

        <Link to="/admin/turfs" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-purple-100 text-purple-600"><Trophy className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Active Turfs</p>
            <p className="text-xl font-bold text-gray-900">{stats.totalTurfs}</p>
            {stats.pendingTurfs > 0 && <p className="text-[10px] text-amber-600 font-semibold">{stats.pendingTurfs} pending</p>}
          </div>
        </Link>

        <Link to="/admin/users" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-indigo-100 text-indigo-600"><Users className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Active Users</p>
            <p className="text-xl font-bold text-gray-900">{stats.activeUsers}</p>
          </div>
        </Link>

        <Link to="/admin/disputes" className="bg-white p-5 rounded-xl shadow-xs border flex items-center gap-3 hover:shadow-md transition">
          <div className="p-2.5 rounded-full bg-red-100 text-red-600"><Percent className="w-5 h-5" /></div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Cancel Rate</p>
            <p className="text-xl font-bold text-gray-900">{stats.cancellationRate}%</p>
            {stats.openDisputes > 0 && <p className="text-[10px] text-red-600 font-semibold">{stats.openDisputes} open disputes</p>}
          </div>
        </Link>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Top Performing Venues (Commission)</h2>
          {stats.topTurfs.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No booking earnings yet.</p>
          ) : (
            <ol className="divide-y">
              {stats.topTurfs.map((t, idx) => (
                <li key={t.name} className="py-3 flex items-center justify-between text-sm">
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

        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-700" /> Peak Booking Hours
          </h2>
          {stats.peakHours.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No slot data yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.peakHours.map((h) => {
                const max = stats.peakHours[0].count || 1;
                const width = Math.max(15, Math.round((h.count / max) * 100));
                return (
                  <div key={h.slot} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-700">
                      <span>{h.slot}</span>
                      <span>{h.count} booking{h.count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white p-6 rounded-xl shadow-xs border">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-700" /> Admin Audit Logs
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Time</th>
                <th className="px-4 py-2.5">Actor</th>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Target</th>
                <th className="px-4 py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {auditLogs.slice(0, 10).map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-medium">{log.actor}</td>
                  <td className="px-4 py-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-gray-800">{log.target}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
