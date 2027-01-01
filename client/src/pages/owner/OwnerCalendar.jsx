import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Plus, Ban, QrCode, CheckCircle2, UserX, Flag, Lock, Unlock } from 'lucide-react';
import { generateTimeSlots, getSlotPrice, isSlotBlocked, getSlotBlockReason } from '../../utils/slots';

export default function OwnerCalendar() {
  const { activeTurf } = useOutletContext();
  const { bookings, addBooking, updateBooking, updateTurf, toggleSlotBlock, addDispute } = useData();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPitch, setSelectedPitch] = useState('All');
  const [bookingSlot, setBookingSlot] = useState(null);
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [bookingError, setBookingError] = useState('');
  const [blockReason, setBlockReason] = useState('Maintenance');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);

  if (!activeTurf) {
    return <p className="text-gray-500">No turf selected.</p>;
  }

  const slots = generateTimeSlots(activeTurf);
  const pitches = activeTurf.pitches || ['Main Pitch'];

  const dayBookings = bookings.filter((b) => {
    if (b.turfId !== activeTurf._id || b.date !== selectedDate || b.bookingStatus === 'Cancelled') return false;
    if (selectedPitch !== 'All' && b.pitchName && b.pitchName !== selectedPitch) return false;
    return true;
  });

  const isWholeDayBlocked = (activeTurf.blockedDates || []).includes(selectedDate);

  const toggleBlockDate = () => {
    const existing = activeTurf.blockedDates || [];
    const next = isWholeDayBlocked
      ? existing.filter((d) => d !== selectedDate)
      : [...existing, selectedDate];
    updateTurf(activeTurf._id, { blockedDates: next });
  };

  const handleManualBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    try {
      await addBooking({
        turfId: activeTurf._id,
        turfName: activeTurf.name,
        pitchName: selectedPitch === 'All' ? pitches[0] : selectedPitch,
        customerName: customer.name,
        customerPhone: customer.phone,
        date: selectedDate,
        slots: [bookingSlot],
        time: bookingSlot,
        price: getSlotPrice(activeTurf, selectedDate, bookingSlot),
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid'
      });
      setBookingSlot(null);
      setCustomer({ name: '', phone: '' });
    } catch (err) {
      setBookingError(err.message || 'Unable to create booking.');
    }
  };

  const handleVerifyCheckIn = (e) => {
    e.preventDefault();
    const q = verifyCode.trim().toLowerCase();
    if (!q) return;
    const found = bookings.find(
      (b) =>
        b.turfId === activeTurf._id &&
        ((b.qrCode || '').toLowerCase() === q || b._id.toLowerCase().includes(q))
    );
    setVerifyResult(found || 'not_found');
  };

  const handleFlagDispute = (booking) => {
    addDispute({
      bookingId: booking._id,
      turfId: activeTurf._id,
      turfName: activeTurf.name,
      raisedBy: 'Turf Owner',
      type: 'No-Show / Dispute',
      description: `Owner flagged booking ${booking._id} (${booking.customerName}, ${booking.date} ${booking.time}) for Admin review.`
    });
    alert('Dispute flagged to Admin!');
  };

  return (
    <div className="space-y-6">
      {/* QR / Booking ID Check-in Bar */}
      <div className="bg-white p-5 rounded-xl shadow-xs border space-y-3">
        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <QrCode className="w-4 h-4 text-emerald-600" /> Quick Player Check-in (QR Code or Booking ID)
        </h3>
        <form onSubmit={handleVerifyCheckIn} className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Enter QR code (e.g., VTX-BK1001) or Booking ID..."
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg border text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0b3929] text-white text-sm font-semibold cursor-pointer">
            Verify Pass
          </button>
        </form>
        {verifyResult === 'not_found' && (
          <p className="text-xs text-red-600 font-medium">No matching booking found for this turf.</p>
        )}
        {verifyResult && verifyResult !== 'not_found' && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-bold text-emerald-900">
                Verified: {verifyResult.customerName} ({verifyResult.customerPhone})
              </p>
              <p className="text-xs text-emerald-800">
                {verifyResult.date} • {verifyResult.time} • Status: {verifyResult.checkInStatus || 'Pending'}
                {verifyResult.balanceDue > 0 && ` • Collect ₹${verifyResult.balanceDue} at gate`}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  updateBooking(verifyResult._id, { checkInStatus: 'Checked In' });
                  setVerifyResult({ ...verifyResult, checkInStatus: 'Checked In' });
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Mark Checked In
              </button>
              <button
                onClick={() => {
                  updateBooking(verifyResult._id, { checkInStatus: 'Completed', bookingStatus: 'Completed', paymentStatus: 'Paid', balanceDue: 0 });
                  setVerifyResult({ ...verifyResult, checkInStatus: 'Completed' });
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                Mark Completed
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Date, Pitch & Blocking Controls */}
      <div className="bg-white p-5 rounded-xl shadow-xs border flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={selectedPitch}
            onChange={(e) => setSelectedPitch(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="All">All Pitches</option>
            {pitches.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            className="border rounded-lg px-3 py-2 text-xs bg-gray-50 text-gray-700"
            title="Reason used when blocking individual slots"
          >
            <option value="Maintenance">Block Reason: Maintenance</option>
            <option value="Rain / Weather">Block Reason: Rain / Weather</option>
            <option value="Local Tournament">Block Reason: Local Tournament</option>
          </select>
        </div>
        <button
          onClick={toggleBlockDate}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
            isWholeDayBlocked ? 'bg-emerald-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100'
          }`}
        >
          <Ban className="w-4 h-4" /> {isWholeDayBlocked ? 'Unblock Whole Day' : 'Block Whole Day'}
        </button>
      </div>

      {/* Slots Schedule */}
      <div className="bg-white rounded-xl shadow-xs border divide-y">
        {slots.map((slot) => {
          const booking = dayBookings.find((b) => {
            const list = Array.isArray(b.slots) && b.slots.length > 0 ? b.slots : [b.time];
            return list.includes(slot);
          });
          const blocked = isSlotBlocked(activeTurf, selectedDate, slot);
          const reason = blocked ? getSlotBlockReason(activeTurf, selectedDate, slot) : '';

          return (
            <div key={slot} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono font-bold text-gray-800 text-sm w-32">{slot}</span>
                {blocked ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-700">
                    BLOCKED ({reason})
                  </span>
                ) : booking ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                      {booking.checkInStatus || 'BOOKED'}
                    </span>
                    <span className="text-sm font-medium text-gray-800">
                      {booking.customerName} ({booking.customerPhone})
                    </span>
                    {booking.balanceDue > 0 && (
                      <span className="text-xs font-semibold text-amber-700">Due: ₹{booking.balanceDue}</span>
                    )}
                  </div>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                    AVAILABLE • ₹{getSlotPrice(activeTurf, selectedDate, slot)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {booking && (
                  <>
                    {booking.checkInStatus !== 'Completed' && (
                      <button
                        onClick={() => updateBooking(booking._id, { checkInStatus: 'Completed', bookingStatus: 'Completed', paymentStatus: 'Paid', balanceDue: 0 })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                      </button>
                    )}
                    {booking.checkInStatus !== 'No-Show' && booking.checkInStatus !== 'Completed' && (
                      <button
                        onClick={() => updateBooking(booking._id, { checkInStatus: 'No-Show' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                      >
                        <UserX className="w-3.5 h-3.5" /> No-Show
                      </button>
                    )}
                    <button
                      onClick={() => handleFlagDispute(booking)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" /> Flag
                    </button>
                  </>
                )}

                {!isWholeDayBlocked && !booking && (
                  <>
                    <button
                      onClick={() => toggleSlotBlock(activeTurf._id, selectedDate, slot, blockReason)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      {blocked ? <><Unlock className="w-3.5 h-3.5" /> Unblock</> : <><Lock className="w-3.5 h-3.5" /> Block Slot</>}
                    </button>
                    {!blocked && (
                      <button
                        onClick={() => { setBookingSlot(slot); setBookingError(''); }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Book Walk-in
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Walk-in Booking Modal */}
      {bookingSlot && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-1">Walk-in / Offline Booking</h3>
            <p className="text-xs text-gray-500 mb-4">
              {selectedDate} • {bookingSlot} • ₹{getSlotPrice(activeTurf, selectedDate, bookingSlot)}
            </p>
            {bookingError && (
              <p className="mb-3 p-2.5 rounded-lg bg-red-50 text-red-700 text-xs">{bookingError}</p>
            )}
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
