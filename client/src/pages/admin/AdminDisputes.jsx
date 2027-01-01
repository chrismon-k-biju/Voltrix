import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ShieldAlert, CheckCircle2, Trash2, Star, MessageSquare } from 'lucide-react';

export default function AdminDisputes() {
  const { disputes, reviews, feedbacks, resolveDispute, deleteReview, deleteFeedback } = useData();
  const [tab, setTab] = useState('disputes'); // 'disputes' | 'reviews' | 'feedbacks'
  const [notes, setNotes] = useState({});

  const handleResolve = async (id, issueRefund) => {
    const note = (notes[id] || '').trim() || (issueRefund ? 'Approved refund override.' : 'Resolved by Admin.');
    await resolveDispute(id, note, issueRefund);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Dispute & Moderation Center</h2>
        <div className="flex bg-white border rounded-xl p-1 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setTab('disputes')}
            className={`px-4 py-1.5 rounded-lg cursor-pointer ${tab === 'disputes' ? 'bg-emerald-700 text-white' : 'text-gray-600'}`}
          >
            Disputes ({disputes.filter((d) => d.status === 'Open').length} Open)
          </button>
          <button
            onClick={() => setTab('reviews')}
            className={`px-4 py-1.5 rounded-lg cursor-pointer ${tab === 'reviews' ? 'bg-emerald-700 text-white' : 'text-gray-600'}`}
          >
            Review Moderation ({reviews.length})
          </button>
          <button
            onClick={() => setTab('feedbacks')}
            className={`px-4 py-1.5 rounded-lg cursor-pointer ${tab === 'feedbacks' ? 'bg-emerald-700 text-white' : 'text-gray-600'}`}
          >
            User Feedbacks ({feedbacks.length})
          </button>
        </div>
      </div>

      {tab === 'disputes' && (
        <div className="space-y-4">
          {disputes.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border text-center text-sm text-gray-500">
              No disputes recorded.
            </div>
          ) : (
            disputes.map((d) => (
              <div key={d.id} className="bg-white p-5 rounded-xl shadow-xs border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`w-5 h-5 ${d.status === 'Open' ? 'text-red-500' : 'text-emerald-600'}`} />
                    <h3 className="font-bold text-gray-900">{d.type} — {d.turfName}</h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    d.status === 'Open' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Raised by: <strong>{d.raisedBy}</strong> • Date: {d.createdAt} {d.bookingId && `• Booking: ${d.bookingId}`}
                </p>
                <p className="text-sm text-gray-700">{d.description}</p>

                {d.status === 'Resolved' ? (
                  <p className="text-xs bg-emerald-50 text-emerald-900 p-3 rounded-lg flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span><strong>Resolution:</strong> {d.resolutionNote}</span>
                  </p>
                ) : (
                  <div className="pt-2 space-y-2">
                    <input
                      type="text"
                      placeholder="Enter resolution notes..."
                      value={notes[d.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [d.id]: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleResolve(d.id, false)}
                        className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                      {d.bookingId && (
                        <button
                          onClick={() => handleResolve(d.id, true)}
                          className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Resolve & Issue Refund Override
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className={`bg-white p-5 rounded-xl border flex flex-wrap items-start justify-between gap-4 ${rev.flagged ? 'border-red-300 bg-red-50/30' : ''}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">{rev.author}</span>
                  <span className="text-xs text-gray-500">on {rev.turfName}</span>
                  {rev.flagged && (
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold">FLAGGED</span>
                  )}
                </div>
                <div className="flex gap-0.5 text-amber-400">
                  {[...Array(Number(rev.rating) || 5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                </div>
                <p className="text-sm text-gray-700">{rev.comment}</p>
              </div>
              <button
                onClick={() => deleteReview(rev.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Review
              </button>
            </div>
          ))}
        </div>
      )}
      {tab === 'feedbacks' && (
        <div className="space-y-3">
          {feedbacks.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border text-center text-sm text-gray-500">
              No website feedback submitted yet.
            </div>
          ) : (
            feedbacks.map((fb) => (
              <div key={fb.id} className="bg-white p-5 rounded-xl border flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-700" />
                    <span className="font-bold text-gray-900 text-sm">{fb.name}</span>
                    <span className="text-xs text-gray-500">({fb.email})</span>
                  </div>
                  <p className="text-sm text-gray-700">{fb.message}</p>
                  {fb.createdAt && (
                    <p className="text-[11px] text-gray-400">{new Date(fb.createdAt).toLocaleString()}</p>
                  )}
                </div>
                <button
                  onClick={() => deleteFeedback(fb.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
