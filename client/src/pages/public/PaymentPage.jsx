import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CheckCircle2, CreditCard, Smartphone, Landmark, Tag } from 'lucide-react';

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { offers, addBooking } = useData();

  const draft = state?.bookingDraft;

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [offerInput, setOfferInput] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [offerError, setOfferError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!draft) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Booking</h2>
          <p className="text-gray-500 mb-4">Please select a turf and time slot first.</p>
          <Link to="/venues" className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold">
            Browse Venues
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const discount = appliedOffer ? Math.round((draft.price * appliedOffer.discountPercent) / 100) : 0;
  const finalAmount = Math.max(0, draft.price - discount);

  const handleApplyOffer = () => {
    setOfferError('');
    const code = offerInput.trim().toUpperCase();
    const found = offers.find((o) => o.code.toUpperCase() === code && o.active);
    if (!found) {
      setAppliedOffer(null);
      setOfferError('Invalid or expired promo code. Try VOLTRIX10 or FIRSTGAME.');
      return;
    }
    setAppliedOffer(found);
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const saved = await addBooking({
        turfId: draft.turfId,
        turfName: draft.turfName,
        customerName: user?.name || 'Guest Player',
        customerPhone: user?.phone || '9876543210',
        date: draft.date,
        time: draft.time,
        price: finalAmount,
        offerCode: appliedOffer?.code || '',
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid'
      });
      setConfirmedBooking(saved);
    } finally {
      setProcessing(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 max-w-lg w-full p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Booking Confirmed!</h1>
            <p className="text-gray-500 text-sm mt-1">
              Your turf slot has been reserved. Booking ID: <span className="font-mono font-semibold">{confirmedBooking._id}</span>
            </p>
            <div className="bg-gray-50 rounded-xl p-4 my-6 text-left text-sm space-y-2">
              <div className="flex justify-between"><span className="text-gray-500">Turf</span><span className="font-semibold">{confirmedBooking.turfName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="font-semibold">{confirmedBooking.date}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Slot</span><span className="font-semibold">{confirmedBooking.time}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Amount Paid</span><span className="font-bold text-emerald-700">₹{confirmedBooking.price}</span></div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/profile')}
                className="flex-1 py-3 rounded-xl bg-[#0b3929] text-white font-semibold hover:bg-[#105529] cursor-pointer"
              >
                View My Bookings
              </button>
              <button
                onClick={() => navigate('/venues')}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 cursor-pointer"
              >
                Book Another
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Complete Your Payment</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleConfirmPayment} className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Select Payment Method</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'upi', label: 'UPI', icon: Smartphone },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Net Banking', icon: Landmark }
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 font-semibold text-sm transition cursor-pointer ${
                      paymentMethod === id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'upi' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                <input
                  type="text"
                  required
                  placeholder="yourname@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                  <input type="text" required placeholder="4242 •••• •••• 4242" className="w-full px-4 py-2.5 rounded-xl border border-gray-300" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" required placeholder="MM / YY" className="px-4 py-2.5 rounded-xl border border-gray-300" />
                  <input type="password" required placeholder="CVV" className="px-4 py-2.5 rounded-xl border border-gray-300" />
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Choose Bank</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white">
                  <option>State Bank of India (SBI)</option>
                  <option>HDFC Bank</option>
                  <option>Federal Bank</option>
                  <option>ICICI Bank</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3.5 rounded-xl bg-[#0b3929] text-white font-bold text-lg hover:bg-[#105529] transition cursor-pointer"
            >
              {processing ? 'Processing Payment...' : `Pay ₹${finalAmount} & Confirm`}
            </button>
          </form>

          {/* Order summary + promo */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-fit space-y-5">
            <h3 className="text-lg font-bold text-gray-900 border-b pb-3">Order Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Venue</span><span className="font-semibold text-right">{draft.turfName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{draft.date}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Time</span><span>{draft.time}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{draft.price}</span></div>
              {appliedOffer && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo ({appliedOffer.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t text-base font-bold">
                <span>Total Payable</span>
                <span className="text-emerald-700">₹{finalAmount}</span>
              </div>
            </div>

            <div className="pt-3 border-t">
              <label className="text-xs font-semibold uppercase text-gray-500 flex items-center gap-1 mb-2">
                <Tag className="w-3.5 h-3.5" /> Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="VOLTRIX10"
                  value={offerInput}
                  onChange={(e) => setOfferInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyOffer}
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {offerError && <p className="text-xs text-red-600 mt-1.5">{offerError}</p>}
              {appliedOffer && (
                <p className="text-xs text-emerald-700 mt-1.5 font-medium">
                  {appliedOffer.discountPercent}% discount applied!
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
