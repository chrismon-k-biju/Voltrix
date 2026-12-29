import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Plus, Ban } from 'lucide-react';

const SLOTS = [
  '06:00 - 07:00',
  '07:00 - 08:00',
  '08:00 - 09:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00'
];

export default function OwnerCalendar() {
  const { activeTurf } = useOutletContext();
  const { bookings, addBooking, updateTurf } = useData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookingSlot, setBookingSlot] = useState(null);
  const [customer, setCustomer] = useState({ name: '', phone: '' });

  if (!activeTurf) {
    return <p className="text-gray-500">No turf selected.</p>;
  }

  const dayBookings = bookings.filter(
    (b) => b.turfId === activeTurf._id && b.date === selectedDate && b.bookingStatus !== 'Cancelled'
  );
  const isBlocked = (activeTurf.blockedDates || []).includes(selectedDate);

  const toggleBlockDate = () => {
    const existing = activeTurf.blockedDates || [];
    const next = isBlocked
      ? existing.filter((d) => d !== selectedDate)
      : [...existing, selectedDate];
    updateTurf(activeTurf._id, { blockedDates: next });
  };

  const handleManualBook = async (e) => {
    e.preventDefault();
    await addBooking({
      turfId: activeTurf._id,
      turfName: activeTurf.name,
      customerName: customer.name,
      customerPhone: customer.phone,
      date: selectedDate,
      time: bookingSlot,
      price: activeTurf.standardRate || 1000,
      bookingStatus: 'Confirmed',
      paymentStatus: 'Paid'
    });
    setBookingSlot(null);
    setCustomer({ name: '', phone: '' });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl shadow-xs border flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-gray-700">Select Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          onClick={toggleBlockDate}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            isBlocked ? 'bg-emerald-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100'
          }`}
        >
          <Ban className="w-4 h-4" /> {isBlocked ? 'Unblock Date' : 'Block Whole Day'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-xs border divide-y">
        {SLOTS.map((slot) => {
          const booking = dayBookings.find((b) => b.time === slot);
          return (
            <div key={slot} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="font-mono font-bold text-gray-800 w-32">{slot}</span>
                {isBlocked ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-600">BLOCKED</span>
                ) : booking ? (
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">BOOKED</span>
                    <span className="text-sm font-medium text-gray-800">
                      {booking.customerName} ({booking.customerPhone})
                    </span>
                  </div>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">AVAILABLE</span>
                )}
              </div>
              {!isBlocked && !booking && (
                <button
                  onClick={() => setBookingSlot(slot)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Walk-in Booking
                </button>
              )}
            </div>
          );
        })}
      </div>

      {bookingSlot && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-1">Walk-in Booking</h3>
            <p className="text-xs text-gray-500 mb-4">{selectedDate} • {bookingSlot}</p>
            <form onSubmit={handleManualBook} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Customer Name"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setBookingSlot(null)} className="flex-1 py-2 rounded-lg bg-gray-100 text-sm font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold cursor-pointer">
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
