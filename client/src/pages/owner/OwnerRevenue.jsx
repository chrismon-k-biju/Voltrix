import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';

export default function OwnerRevenue() {
  const { activeTurf } = useOutletContext();
  const { bookings } = useData();

  const confirmed = bookings.filter(
    (b) => (!activeTurf || b.turfId === activeTurf._id) && b.bookingStatus !== 'Cancelled'
  );
  const gross = confirmed.reduce((s, b) => s + (Number(b.price) || 0), 0);
  const commission = Math.round(gross * 0.1);
  const netPayout = gross - commission;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Gross Bookings</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">₹{gross}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">VolTrix Fee (10%)</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">-₹{commission}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border">
          <p className="text-xs font-semibold text-gray-500 uppercase">Net Owner Payout</p>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">₹{netPayout}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-xs border overflow-x-auto">
        <div className="p-4 border-b font-bold text-gray-900">Booking Payout History</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Slot</th>
              <th className="px-4 py-3">Gross</th>
              <th className="px-4 py-3">Your Share (90%)</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {confirmed.map((b) => (
              <tr key={b._id}>
                <td className="px-4 py-3">{b.date}</td>
                <td className="px-4 py-3 font-medium">{b.customerName}</td>
                <td className="px-4 py-3 text-gray-500">{b.time}</td>
                <td className="px-4 py-3">₹{b.price}</td>
                <td className="px-4 py-3 font-bold text-emerald-700">₹{Math.round((Number(b.price) || 0) * 0.9)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
