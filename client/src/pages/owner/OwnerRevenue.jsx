import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Download } from 'lucide-react';
import { generateTimeSlots, downloadCsv } from '../../utils/slots';

export default function OwnerRevenue() {
  const { activeTurf } = useOutletContext();
  const { bookings, calculateCommission, settledBookingIds } = useData();
  const [period, setPeriod] = useState('all'); // 'daily' | 'weekly' | 'monthly' | 'all'

  const todayStr = new Date().toISOString().split('T')[0];

  const confirmed = useMemo(() => {
    const now = new Date(`${todayStr}T00:00:00`).getTime();
    return bookings.filter((b) => {
      if ((activeTurf && b.turfId !== activeTurf._id) || b.bookingStatus === 'Cancelled') return false;
      if (period === 'all') return true;
      const bTime = new Date(`${b.date}T00:00:00`).getTime();
      const diffDays = Math.abs(now - bTime) / 86400000;
      if (period === 'daily') return b.date === todayStr;
      if (period === 'weekly') return diffDays <= 7;
      if (period === 'monthly') return diffDays <= 30;
      return true;
    });
  }, [bookings, activeTurf, period, todayStr]);

  const gross = confirmed.reduce((s, b) => s + (Number(b.price) || 0), 0);
  const commission = confirmed.reduce((s, b) => s + calculateCommission(b), 0);
  const netPayout = gross - commission;

  const totalSlotsPerDay = generateTimeSlots(activeTurf).length || 10;
  const periodDays = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
  const bookedSlotCount = confirmed.reduce((sum, b) => sum + (Array.isArray(b.slots) ? b.slots.length : 1), 0);
  const occupancyRate = Math.min(100, Math.round((bookedSlotCount / (totalSlotsPerDay * periodDays)) * 100));

  const handleExportCsv = () => {
    const headers = ['Booking ID', 'Date', 'Customer', 'Slot', 'Gross (INR)', 'Commission (INR)', 'Net Payout (INR)', 'Settlement'];
    const rows = confirmed.map((b) => {
      const fee = calculateCommission(b);
      const net = (Number(b.price) || 0) - fee;
      return [
        b._id,
        b.date,
        b.customerName,
        b.time,
        b.price,
        fee,
        net,
        settledBookingIds.includes(b._id) ? 'Settled' : 'Pending'
      ];
    });
    downloadCsv(`voltrix-payout-${period}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex bg-white border rounded-xl p-1 text-xs sm:text-sm font-semibold">
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'all', label: 'All Time' }
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-3.5 py-1.5 rounded-lg cursor-pointer ${
                period === p.id ? 'bg-emerald-600 text-white' : 'text-gray-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs sm:text-sm font-semibold hover:bg-gray-800 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Gross Bookings</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">₹{gross}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Platform Commission</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">-₹{commission}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Net Owner Payout</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">₹{netPayout}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Occupancy Rate</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-indigo-700 mt-2">{occupancyRate}%</p>
          <p className="text-[11px] text-gray-500 mt-1">{bookedSlotCount} slots booked</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-xs border overflow-x-auto">
        <div className="p-4 border-b font-bold text-gray-900">Booking Payout & Settlement History</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Slot</th>
              <th className="px-4 py-3">Gross</th>
              <th className="px-4 py-3">Net Share</th>
              <th className="px-4 py-3">Settlement</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {confirmed.map((b) => {
              const fee = calculateCommission(b);
              const net = (Number(b.price) || 0) - fee;
              const settled = settledBookingIds.includes(b._id);
              return (
                <tr key={b._id}>
                  <td className="px-4 py-3">{b.date}</td>
                  <td className="px-4 py-3 font-medium">{b.customerName}</td>
                  <td className="px-4 py-3 text-gray-500">{b.time}</td>
                  <td className="px-4 py-3">₹{b.price}</td>
                  <td className="px-4 py-3 font-bold text-emerald-700">₹{net}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      settled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {settled ? 'Settled' : 'Pending'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
