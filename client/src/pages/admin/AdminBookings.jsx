import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Plus, Search, Eye, X } from 'lucide-react';

export default function AdminBookings() {
  const { bookings, turfs, addBooking, updateBooking } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createError, setCreateError] = useState('');

  const [newForm, setNewForm] = useState({
    turfId: turfs[0]?._id || '',
    customerName: '',
    customerPhone: '',
    date: new Date().toISOString().split('T')[0],
    time: '18:00 - 19:00',
    price: turfs[0]?.standardRate || 1000,
    paymentStatus: 'Paid'
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return bookings.filter((b) => {
      const matchSearch =
        !q ||
        b.customerName?.toLowerCase().includes(q) ||
        b.turfName?.toLowerCase().includes(q) ||
        b._id?.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || b.bookingStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookings, search, statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    try {
      const turf = turfs.find((t) => t._id === newForm.turfId);
      await addBooking({
        ...newForm,
        turfName: turf?.name || 'Turf',
        price: Number(newForm.price),
        bookingStatus: 'Confirmed'
      });
      setShowCreate(false);
      setNewForm({ ...newForm, customerName: '', customerPhone: '' });
    } catch (err) {
      setCreateError(err.message || 'Could not create booking.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Booking
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by customer, turf, or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Turf</th>
              <th className="px-4 py-3">Date & Slot</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((b) => (
              <tr key={b._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{b._id.slice(-6)}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900">{b.customerName}</p>
                  <p className="text-xs text-gray-500">{b.customerPhone}</p>
                </td>
                <td className="px-4 py-3 font-medium">{b.turfName}</td>
                <td className="px-4 py-3 text-xs">
                  <p>{b.date}</p>
                  <p className="text-gray-500">{b.time}</p>
                </td>
                <td className="px-4 py-3 font-semibold">₹{b.price}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      b.bookingStatus === 'Cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => setSelectedBooking(b)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>
                  {b.bookingStatus !== 'Cancelled' && (
                    <button
                      onClick={() => updateBooking(b._id, { bookingStatus: 'Cancelled', paymentStatus: 'Refunded' })}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Booking Details</h3>
              <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Booking ID</dt><dd className="font-mono">{selectedBooking._id}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Turf</dt><dd className="font-semibold">{selectedBooking.turfName}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Customer</dt><dd>{selectedBooking.customerName}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Phone</dt><dd>{selectedBooking.customerPhone}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Date</dt><dd>{selectedBooking.date}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Time</dt><dd>{selectedBooking.time}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Price</dt><dd className="font-bold text-emerald-700">₹{selectedBooking.price}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Payment</dt><dd>{selectedBooking.paymentStatus}</dd></div>
              {selectedBooking.paymentMethod && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Method</dt>
                  <dd className="uppercase text-right">
                    {selectedBooking.paymentMethod}
                    {selectedBooking.paymentReference ? ` (${selectedBooking.paymentReference})` : ''}
                  </dd>
                </div>
              )}
              <div className="flex justify-between"><dt className="text-gray-500">Status</dt><dd>{selectedBooking.bookingStatus}</dd></div>
            </dl>
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Create New Booking</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              {createError && (
                <p className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium">{createError}</p>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Turf</label>
                <select
                  value={newForm.turfId}
                  onChange={(e) => {
                    const t = turfs.find((x) => x._id === e.target.value);
                    setNewForm({ ...newForm, turfId: e.target.value, price: t?.standardRate || 1000 });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
                >
                  {turfs.map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Customer Name"
                value={newForm.customerName}
                onChange={(e) => setNewForm({ ...newForm, customerName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Customer Phone"
                value={newForm.customerPhone}
                onChange={(e) => setNewForm({ ...newForm, customerPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={newForm.date}
                  onChange={(e) => setNewForm({ ...newForm, date: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newForm.time}
                  onChange={(e) => setNewForm({ ...newForm, time: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                />
              </div>
              <input
                type="number"
                required
                value={newForm.price}
                onChange={(e) => setNewForm({ ...newForm, price: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
              >
                Save Booking
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
