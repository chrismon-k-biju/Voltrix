import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Clock, Check, ArrowLeft, CalendarDays, Heart, Star, Repeat, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  generateTimeSlots,
  getSlotBreakdown,
  formatPeakLabel,
  isSlotBlocked,
  getSlotBlockReason
} from '../../utils/slots';

export default function TurfDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { turfs, bookings, reviews, favorites, toggleFavorite } = useData();
  const { user } = useAuth();

  const turf = turfs.find((t) => t._id === id);
  const today = new Date().toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedPitch, setSelectedPitch] = useState(turf?.pitches?.[0] || 'Main Pitch');
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [recurringWeeks, setRecurringWeeks] = useState(1);

  const timeSlots = useMemo(() => generateTimeSlots(turf), [turf]);
  const turfReviews = useMemo(() => reviews.filter((r) => r.turfId === id), [reviews, id]);
  const isFav = user ? (favorites[user._id] || []).includes(id) : false;

  const bookedSlots = useMemo(() => {
    const set = new Set();
    bookings
      .filter((b) => {
        if (b.turfId !== id || b.date !== selectedDate || b.bookingStatus === 'Cancelled') return false;
        if (b.pitchName && selectedPitch && b.pitchName !== selectedPitch) return false;
        return true;
      })
      .forEach((b) => {
        const list = Array.isArray(b.slots) && b.slots.length > 0 ? b.slots : [b.time];
        list.forEach((s) => set.add(s));
      });
    return set;
  }, [bookings, id, selectedDate, selectedPitch]);

  if (!turf) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Turf Not Found</h2>
          <Link to="/venues" className="text-emerald-700 font-semibold hover:underline">
            Back to all venues
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const singleDayTotal = selectedSlots.reduce(
    (sum, s) => sum + getSlotBreakdown(turf, selectedDate, s).total,
    0
  );
  const grandTotal = singleDayTotal * recurringWeeks;

  const handleProceed = () => {
    if (selectedSlots.length === 0) return;
    const sortedSlots = [...selectedSlots].sort();
    const bookingDraft = {
      turfId: turf._id,
      turfName: turf.name,
      pitchName: selectedPitch,
      location: turf.location,
      date: selectedDate,
      slots: sortedSlots,
      time: sortedSlots.join(', '),
      recurringWeeks,
      unitPrice: singleDayTotal,
      price: grandTotal
    };
    if (!user) {
      navigate('/login', { state: { from: `/venues/${turf._id}` } });
      return;
    }
    navigate('/payment', { state: { bookingDraft } });
  };

  const isDateBlocked = (turf.blockedDates || []).includes(selectedDate);
  const avgRating =
    turfReviews.length > 0
      ? (turfReviews.reduce((s, r) => s + Number(r.rating), 0) / turfReviews.length).toFixed(1)
      : '4.8';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/venues" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Venues
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Turf info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <img
                src={turf.photos?.[0] || '/images/turf-life.jpeg'}
                alt={turf.name}
                onError={(e) => { e.currentTarget.src = '/images/turf-life.jpeg'; }}
                className="w-full h-64 sm:h-80 object-cover"
              />
              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{turf.name}</h1>
                      <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                        {turf.surfaceType || 'Artificial'} Turf
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-emerald-600" /> {turf.location}
                      </span>
                      <span className="flex items-center gap-1 text-amber-600 font-semibold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {avgRating} ({turfReviews.length} reviews)
                      </span>
                      {turf.locationPin && (
                        <a
                          href={turf.locationPin}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          Open Map <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    {user && (
                      <button
                        type="button"
                        onClick={() => toggleFavorite(user._id, turf._id)}
                        className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer"
                        title="Save to favorites"
                      >
                        <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-gray-500'}`} />
                      </button>
                    )}
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-emerald-700">₹{turf.standardRate || turf.basePrice}/hr</p>
                      {turf.peakPricingRule?.rate && (
                        <p className="text-xs text-amber-600 font-medium">{formatPeakLabel(turf)}</p>
                      )}
                      {Number(turf.floodlightCharge) > 0 && (
                        <p className="text-[11px] text-gray-500">+₹{turf.floodlightCharge} floodlights (6 PM+)</p>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mt-4 leading-relaxed text-sm sm:text-base">{turf.description}</p>

                <div className="mt-4 p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  Free cancellation up to <strong>{turf.cancellationPolicyHours ?? 6} hours</strong> before slot time.
                  Slot duration: <strong>{turf.slotDuration || 60} mins</strong>.
                </div>

                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Amenities</h3>
                  <div className="flex flex-wrap gap-2">
                    {(turf.amenities || ['Parking', 'Floodlights']).map((a, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Slot Picker */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" /> Select Pitch, Date & Slots
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  {Array.isArray(turf.pitches) && turf.pitches.length > 0 && (
                    <select
                      value={selectedPitch}
                      onChange={(e) => { setSelectedPitch(e.target.value); setSelectedSlots([]); }}
                      className="border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      {turf.pitches.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-gray-500" />
                    <input
                      type="date"
                      min={today}
                      value={selectedDate}
                      onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlots([]); }}
                      className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-gray-500">
                Tip: Tap multiple available slots to book back-to-back hours in one checkout.
              </p>

              {isDateBlocked ? (
                <div className="p-6 rounded-xl bg-red-50 text-red-700 text-center font-medium">
                  This turf is closed / blocked for maintenance on {selectedDate}. Please pick another date.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {timeSlots.map((slot) => {
                    const isBooked = bookedSlots.has(slot);
                    const blocked = isSlotBlocked(turf, selectedDate, slot);
                    const blockReason = blocked ? getSlotBlockReason(turf, selectedDate, slot) : '';
                    const isSelected = selectedSlots.includes(slot);
                    const breakdown = getSlotBreakdown(turf, selectedDate, slot);
                    const disabled = isBooked || blocked;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        title={blockReason || (breakdown.floodlight ? `Includes ₹${breakdown.floodlight} floodlight fee` : '')}
                        onClick={() => toggleSlot(slot)}
                        className={`p-3 rounded-xl border text-center transition ${
                          disabled
                            ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#0b3929] border-[#0b3929] text-white shadow-md cursor-pointer'
                            : 'bg-white border-gray-200 hover:border-emerald-600 text-gray-800 cursor-pointer'
                        }`}
                      >
                        <p className={`text-xs font-bold ${disabled ? 'line-through' : ''}`}>{slot}</p>
                        <p className={`text-[11px] mt-1 ${isSelected ? 'text-emerald-200' : 'text-gray-500'}`}>
                          {isBooked ? 'Booked' : blocked ? 'Blocked' : `₹${breakdown.total}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Recurring option */}
              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                  <Repeat className="w-4 h-4 text-emerald-600" />
                  Recurring Weekly Booking
                </div>
                <select
                  value={recurringWeeks}
                  onChange={(e) => setRecurringWeeks(Number(e.target.value))}
                  className="border border-gray-300 rounded-xl px-3 py-1.5 text-sm bg-white"
                >
                  <option value={1}>One-time (1 week)</option>
                  <option value={2}>Repeat for 2 weeks</option>
                  <option value={4}>Repeat for 4 weeks</option>
                </select>
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Player Reviews ({turfReviews.length})</h2>
              {turfReviews.length === 0 ? (
                <p className="text-sm text-gray-500">No reviews yet. Complete a booking to leave the first review!</p>
              ) : (
                <div className="divide-y">
                  {turfReviews.map((rev) => (
                    <div key={rev.id} className="py-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-sm text-gray-900">{rev.author}</p>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{rev.comment}</p>
                      {rev.reply && (
                        <p className="text-xs bg-emerald-50 text-emerald-900 p-2.5 rounded-lg mt-2">
                          <strong>Owner Reply:</strong> {rev.reply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary card */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b">Booking Summary</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Venue</dt>
                  <dd className="font-semibold text-gray-900 text-right">{turf.name}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Pitch</dt>
                  <dd className="font-medium text-gray-800 text-right">{selectedPitch}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Start Date</dt>
                  <dd className="font-medium text-gray-800">{selectedDate}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Slots ({selectedSlots.length})</dt>
                  <dd className="font-medium text-gray-800 text-right">
                    {selectedSlots.length > 0 ? selectedSlots.sort().join(', ') : 'None selected'}
                  </dd>
                </div>
                {recurringWeeks > 1 && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Recurring</dt>
                    <dd className="font-semibold text-emerald-700">{recurringWeeks} weekly sessions</dd>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t text-base font-bold">
                  <dt className="text-gray-900">Total Amount</dt>
                  <dd className="text-emerald-700">₹{grandTotal}</dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={selectedSlots.length === 0}
                onClick={handleProceed}
                className="mt-6 w-full py-3.5 rounded-xl bg-[#0b3929] text-white font-semibold hover:bg-[#105529] transition disabled:opacity-40 cursor-pointer"
              >
                {user ? 'Proceed to Payment' : 'Sign In to Book'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
