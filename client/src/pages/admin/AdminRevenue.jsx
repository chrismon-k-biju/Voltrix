import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Plus, Trash2, Tag, CheckCircle2, RotateCcw } from 'lucide-react';

export default function AdminRevenue() {
  const {
    bookings,
    offers,
    settledBookingIds,
    calculateCommission,
    markBookingSettled,
    updateBooking,
    logAdminAction,
    addOffer,
    toggleOffer,
    deleteOffer
  } = useData();
  const [tab, setTab] = useState('revenue'); // 'revenue' | 'transactions' | 'offers'
  const [offerForm, setOfferForm] = useState({ code: '', discountPercent: 10, description: '', expiry: '2026-12-31' });

  const metrics = useMemo(() => {
    const active = bookings.filter((b) => b.bookingStatus !== 'Cancelled');
    const gross = active.reduce((s, b) => s + (Number(b.price) || 0), 0);
    const commission = active.reduce((s, b) => s + calculateCommission(b), 0);
    const ownerPayout = gross - commission;
    const settledAmount = active
      .filter((b) => settledBookingIds.includes(b._id))
      .reduce((s, b) => s + ((Number(b.price) || 0) - calculateCommission(b)), 0);
    return { gross, commission, ownerPayout, settledAmount, count: active.length };
  }, [bookings, calculateCommission, settledBookingIds]);

  const handleRefundOverride = async (b) => {
    await updateBooking(b._id, {
      bookingStatus: 'Cancelled',
      paymentStatus: 'Refunded',
      refundStatus: 'Admin Refund Override (100%)'
    });
    logAdminAction('Issued Refund Override', b._id, `Refunded ₹${b.price} for ${b.turfName}`);
  };

  const handleAddOffer = (e) => {
    e.preventDefault();
    if (!offerForm.code.trim()) return;
    addOffer({
      code: offerForm.code.trim().toUpperCase(),
      discountPercent: Number(offerForm.discountPercent),
      description: offerForm.description,
      expiry: offerForm.expiry
    });
    logAdminAction('Created Promo Code', offerForm.code.trim().toUpperCase(), `${offerForm.discountPercent}% off`);
    setOfferForm({ code: '', discountPercent: 10, description: '', expiry: '2026-12-31' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Financials, Settlements & Offers</h2>
        <div className="flex bg-white border rounded-xl p-1 text-xs sm:text-sm font-semibold">
          {['revenue', 'transactions', 'offers'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg capitalize cursor-pointer ${
                tab === t ? 'bg-emerald-700 text-white' : 'text-gray-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'revenue' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-xl shadow-xs border">
            <p className="text-xs font-semibold text-gray-500 uppercase">Platform GMV</p>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">₹{metrics.gross}</p>
            <p className="text-xs text-gray-500 mt-1">{metrics.count} confirmed bookings</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-xs border">
            <p className="text-xs font-semibold text-gray-500 uppercase">Platform Commission</p>
            <p className="text-3xl font-extrabold text-emerald-700 mt-2">₹{metrics.commission}</p>
            <p className="text-xs text-gray-500 mt-1">Global + custom owner rates</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-xs border">
            <p className="text-xs font-semibold text-gray-500 uppercase">Total Owner Payouts</p>
            <p className="text-3xl font-extrabold text-indigo-700 mt-2">₹{metrics.ownerPayout}</p>
            <p className="text-xs text-gray-500 mt-1">Settled: ₹{metrics.settledAmount}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-xs border">
            <p className="text-xs font-semibold text-gray-500 uppercase">Pending Settlement</p>
            <p className="text-3xl font-extrabold text-amber-600 mt-2">₹{Math.max(0, metrics.ownerPayout - metrics.settledAmount)}</p>
            <p className="text-xs text-gray-500 mt-1">Awaiting payout cycle</p>
          </div>
        </div>
      )}

      {tab === 'transactions' && (
        <div className="bg-white rounded-xl shadow-xs border overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">Txn ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Turf</th>
                <th className="px-4 py-3">Gross / Fee</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Settlement / Override</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bookings.map((b) => {
                const fee = calculateCommission(b);
                const settled = settledBookingIds.includes(b._id);
                return (
                  <tr key={b._id}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">TXN-{b._id.slice(-6)}</td>
                    <td className="px-4 py-3 font-medium">{b.customerName}</td>
                    <td className="px-4 py-3">{b.turfName}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold">₹{b.price}</span>
                      <span className="text-xs text-gray-400 ml-1">(fee ₹{fee})</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          b.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : b.paymentStatus === 'Refunded'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {b.bookingStatus !== 'Cancelled' && (
                        <>
                          {settled ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                            </span>
                          ) : (
                            <button
                              onClick={() => markBookingSettled(b._id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                            >
                              Settle Payout
                            </button>
                          )}
                          <button
                            onClick={() => handleRefundOverride(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" /> Refund
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddOffer} className="bg-white p-6 rounded-xl shadow-xs border space-y-4 h-fit">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" /> Create Promo Offer
            </h3>
            <input type="text" required placeholder="Code (e.g., SUMMER25)" value={offerForm.code} onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm uppercase" />
            <input type="number" required min="1" max="80" placeholder="Discount %" value={offerForm.discountPercent} onChange={(e) => setOfferForm({ ...offerForm, discountPercent: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
            <input type="text" required placeholder="Description" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
            <input type="date" required value={offerForm.expiry} onChange={(e) => setOfferForm({ ...offerForm, expiry: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm cursor-pointer">
              Add Offer
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {offers.map((o) => (
              <div key={o.id} className="bg-white p-5 rounded-xl shadow-xs border flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-700" />
                    <span className="font-mono font-bold text-gray-900">{o.code}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      {o.discountPercent}% OFF
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{o.description}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Expires: {o.expiry}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleOffer(o.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      o.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {o.active ? 'Active' : 'Paused'}
                  </button>
                  <button onClick={() => deleteOffer(o.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
