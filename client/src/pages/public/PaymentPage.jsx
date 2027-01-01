import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CheckCircle2, CreditCard, Smartphone, Landmark, Tag, Download } from 'lucide-react';
import { generateQrSvgDataUrl, downloadBookingReceipt } from '../../utils/slots';

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { offers, addBooking } = useData();

  const draft = state?.bookingDraft;

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paymentType, setPaymentType] = useState('Full'); // 'Full' | 'Advance'
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('State Bank of India (SBI)');
  const [paymentError, setPaymentError] = useState('');
  const [offerInput, setOfferInput] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [offerError, setOfferError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedBookings, setConfirmedBookings] = useState([]);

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

  const weeks = draft.recurringWeeks || 1;
  const discount = appliedOffer ? Math.round((draft.price * appliedOffer.discountPercent) / 100) : 0;
  const finalAmount = Math.max(0, draft.price - discount);
  const amountDueNow = paymentType === 'Advance' ? Math.round(finalAmount * 0.3) : finalAmount;
  const balanceAtVenue = finalAmount - amountDueNow;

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
    setPaymentError('');

    if (paymentMethod === 'upi' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setPaymentError('Please enter a valid UPI ID (e.g., name@okaxis).');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 13 || digits.length > 19) {
        setPaymentError('Please enter a valid card number.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError('Please enter expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setPaymentError('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
    }

    setProcessing(true);
    try {
      const created = [];
      const perSessionTotal = Math.round(finalAmount / weeks);
      const perSessionPaid = Math.round(amountDueNow / weeks);
      const perSessionBalance = Math.max(0, perSessionTotal - perSessionPaid);

      const paymentReference =
        paymentMethod === 'upi'
          ? upiId.trim()
          : paymentMethod === 'card'
          ? `Card ****${cardNumber.replace(/\D/g, '').slice(-4)}`
          : selectedBank;

      for (let w = 0; w < weeks; w++) {
        const sessionDate = addDays(draft.date, w * 7);
        const saved = await addBooking({
          userId: user?._id,
          turfId: draft.turfId,
          turfName: draft.turfName,
          pitchName: draft.pitchName || 'Main Pitch',
          customerName: user?.name || 'Guest Player',
          customerPhone: user?.phone || '9876543210',
          date: sessionDate,
          slots: draft.slots || [draft.time],
          time: draft.time,
          price: perSessionTotal,
          paymentType,
          paymentMethod,
          paymentReference,
          amountPaid: perSessionPaid,
          balanceDue: perSessionBalance,
          offerCode: appliedOffer?.code || '',
          bookingStatus: 'Confirmed',
          paymentStatus: paymentType === 'Advance' ? 'Advance Paid' : 'Paid'
        });
        created.push(saved);
      }
      setConfirmedBookings(created);
    } catch (err) {
      setPaymentError(err.message || 'Booking failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (confirmedBookings.length > 0) {
    const primary = confirmedBookings[0];
    const qrSrc = generateQrSvgDataUrl(primary.qrCode || primary._id);

    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 max-w-lg w-full p-6 sm:p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {confirmedBookings.length > 1 ? `${confirmedBookings.length} Sessions Confirmed!` : 'Booking Confirmed!'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Show this QR Pass at the venue gate for instant check-in.
            </p>

            <div className="my-5 flex flex-col items-center">
              <img src={qrSrc} alt="Check-in QR Pass" className="w-36 h-36 border rounded-xl p-2 bg-white shadow-xs" />
              <span className="mt-2 font-mono text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
                {primary.qrCode || primary._id}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-5 text-left text-sm space-y-2">
              <div className="flex justify-between"><span className="text-gray-500">Turf</span><span className="font-semibold text-right">{primary.turfName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Pitch</span><span className="font-medium">{primary.pitchName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Dates</span><span className="font-semibold text-right">{confirmedBookings.map((b) => b.date).join(', ')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Slot(s)</span><span className="font-semibold text-right">{primary.time}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Paid Online</span><span className="font-bold text-emerald-700">₹{amountDueNow}</span></div>
              {balanceAtVenue > 0 && (
                <div className="flex justify-between text-amber-700 font-semibold">
                  <span>Payable at Venue</span>
                  <span>₹{balanceAtVenue}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => downloadBookingReceipt(primary)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-emerald-700 text-emerald-800 font-semibold text-sm hover:bg-emerald-50 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Receipt
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="flex-1 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold text-sm hover:bg-[#105529] cursor-pointer"
              >
                My Bookings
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

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-6 sm:mb-8">Complete Your Payment</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleConfirmPayment} className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
            {/* Payment option: Full vs Advance */}
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-3">Payment Plan</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentType('Full')}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    paymentType === 'Full'
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <p className="font-bold text-sm text-gray-900">Pay Full Amount</p>
                  <p className="text-xs text-gray-500 mt-0.5">Pay ₹{finalAmount} online now</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentType('Advance')}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    paymentType === 'Advance'
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <p className="font-bold text-sm text-gray-900">Pay 30% Advance</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    ₹{Math.round(finalAmount * 0.3)} now • ₹{finalAmount - Math.round(finalAmount * 0.3)} at venue
                  </p>
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900 mb-3">Select Payment Method</h2>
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
                    className={`p-3.5 rounded-xl border flex flex-col items-center gap-1.5 font-semibold text-xs sm:text-sm transition cursor-pointer ${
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
                  <input
                    type="text"
                    required
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                  <input
                    type="password"
                    required
                    placeholder="CVV"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Choose Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white"
                >
                  <option>State Bank of India (SBI)</option>
                  <option>HDFC Bank</option>
                  <option>Federal Bank</option>
                  <option>ICICI Bank</option>
                </select>
              </div>
            )}

            {paymentError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {paymentError}
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3.5 rounded-xl bg-[#0b3929] text-white font-bold text-base sm:text-lg hover:bg-[#105529] transition cursor-pointer"
            >
              {processing ? 'Processing Payment...' : `Pay ₹${amountDueNow} & Confirm`}
            </button>
          </form>

          {/* Order summary + promo */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-fit space-y-5">
            <h3 className="text-lg font-bold text-gray-900 border-b pb-3">Order Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2"><span className="text-gray-500">Venue</span><span className="font-semibold text-right">{draft.turfName}</span></div>
              <div className="flex justify-between gap-2"><span className="text-gray-500">Pitch</span><span className="text-right">{draft.pitchName || 'Main Pitch'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Start Date</span><span>{draft.date}</span></div>
              <div className="flex justify-between gap-2"><span className="text-gray-500">Slot(s)</span><span className="text-right">{draft.time}</span></div>
              {weeks > 1 && <div className="flex justify-between"><span className="text-gray-500">Recurring</span><span className="font-semibold text-emerald-700">{weeks} weeks</span></div>}
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{draft.price}</span></div>
              {appliedOffer && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo ({appliedOffer.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t text-base font-bold">
                <span>Due Online Now</span>
                <span className="text-emerald-700">₹{amountDueNow}</span>
              </div>
              {balanceAtVenue > 0 && (
                <div className="flex justify-between text-xs text-amber-700 font-semibold">
                  <span>Balance at Venue</span>
                  <span>₹{balanceAtVenue}</span>
                </div>
              )}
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
