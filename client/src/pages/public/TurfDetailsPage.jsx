import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Clock, Check, ArrowLeft, CalendarDays } from 'lucide-react';

const TIME_SLOTS = [
  '06:00 - 07:00',
  '07:00 - 08:00',
  '08:00 - 09:00',
  '09:00 - 10:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00'
];

export default function TurfDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { turfs, bookings } = useData();
  const { user } = useAuth();

  const turf = turfs.find((t) => t._id === id);
  const today = new Date().toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState('');

  const bookedSlots = useMemo(() => {
    return new Set(
      bookings
        .filter((b) => b.turfId === id && b.date === selectedDate && b.bookingStatus !== 'Cancelled')
        .map((b) => b.time)
    );
  }, [bookings, id, selectedDate]);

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

  const isPeakSlot = (slot) => {
    if (!turf.peakPricingRule?.rate) return false;
    const hour = parseInt(slot.split(':')[0], 10);
    return hour >= 18;
  };

  const getSlotPrice = (slot) => {
    if (isPeakSlot(slot) && turf.peakPricingRule?.rate) {
      return turf.peakPricingRule.rate;
    }
    return turf.standardRate || turf.basePrice || 1000;
  };

  const handleProceed = () => {
    if (!selectedSlot) return;
    const bookingDraft = {
      turfId: turf._id,
      turfName: turf.name,
      location: turf.location,
      date: selectedDate,
      time: selectedSlot,
      price: getSlotPrice(selectedSlot)
    };
    if (!user) {
      navigate('/login', { state: { from: `/venues/${turf._id}` } });
      return;
    }
    navigate('/payment', { state: { bookingDraft } });
  };

  const isDateBlocked = (turf.blockedDates || []).includes(selectedDate);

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
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">{turf.name}</h1>
                    <p className="text-gray-500 flex items-center gap-1.5 mt-1">
                      <MapPin className="w-4 h-4 text-emerald-600" /> {turf.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-emerald-700">₹{turf.standardRate || turf.basePrice}/hr</p>
                    {turf.peakPricingRule?.rate && (
                      <p className="text-xs text-amber-600 font-medium">Peak (6 PM+): ₹{turf.peakPricingRule.rate}/hr</p>
                    )}
                  </div>
                </div>

                <p className="text-gray-600 mt-4 leading-relaxed">{turf.description}</p>

                <div className="mt-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3">Amenities</h3>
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
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" /> Select Date & Time Slot
                </h2>
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-gray-500" />
                  <input
                    type="date"
                    min={today}
                    value={selectedDate}
                    onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
                    className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {isDateBlocked ? (
                <div className="p-6 rounded-xl bg-red-50 text-red-700 text-center font-medium">
                  This turf is closed / blocked for maintenance on {selectedDate}. Please pick another date.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.has(slot);
                    const isSelected = selectedSlot === slot;
                    const price = getSlotPrice(slot);

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-xl border text-center transition ${
                          isBooked
                            ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-[#0b3929] border-[#0b3929] text-white shadow-md cursor-pointer'
                            : 'bg-white border-gray-200 hover:border-emerald-600 text-gray-800 cursor-pointer'
                        }`}
                      >
                        <p className="text-xs font-bold">{slot}</p>
                        <p className={`text-[11px] mt-1 ${isSelected ? 'text-emerald-200' : 'text-gray-500'}`}>
                          {isBooked ? 'Booked' : `₹${price}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary card */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b">Booking Summary</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Venue</dt>
                  <dd className="font-semibold text-gray-900 text-right">{turf.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Sport</dt>
                  <dd className="font-medium text-gray-800">{turf.type}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Date</dt>
                  <dd className="font-medium text-gray-800">{selectedDate}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Time Slot</dt>
                  <dd className="font-medium text-gray-800">{selectedSlot || 'Not selected'}</dd>
                </div>
                <div className="flex justify-between pt-3 border-t text-base font-bold">
                  <dt className="text-gray-900">Total Amount</dt>
                  <dd className="text-emerald-700">
                    {selectedSlot ? `₹${getSlotPrice(selectedSlot)}` : '₹0'}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={!selectedSlot}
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
