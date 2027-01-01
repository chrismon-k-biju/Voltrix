import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Star, Flag } from 'lucide-react';

export default function OwnerReviews() {
  const { activeTurf, ownedTurfs = [] } = useOutletContext();
  const { reviews, replyToReview, flagReview, addDispute } = useData();
  const [replyDrafts, setReplyDrafts] = useState({});
  const [showAll, setShowAll] = useState(false);

  const ownedIds = new Set(ownedTurfs.map((t) => t._id));
  const ownerScopedReviews = reviews.filter((r) => ownedIds.has(r.turfId));
  const visibleReviews = showAll || !activeTurf
    ? ownerScopedReviews
    : ownerScopedReviews.filter((r) => r.turfId === activeTurf._id);

  const submitReply = (id) => {
    const text = (replyDrafts[id] || '').trim();
    if (!text) return;
    replyToReview(id, text);
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  const handleFlag = (rev) => {
    flagReview(rev.id);
    addDispute({
      turfId: rev.turfId,
      turfName: rev.turfName,
      raisedBy: 'Turf Owner',
      type: 'Abusive / Fake Review',
      description: `Flagged review by ${rev.author}: "${rev.comment}"`
    });
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
        <button
          onClick={() => setShowAll(!showAll)}
          className="px-3.5 py-1.5 rounded-lg border bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          {showAll ? `Filter: ${activeTurf?.name || 'Active Turf'}` : 'Show All Reviews'}
        </button>
      </div>

      {visibleReviews.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border text-center text-sm text-gray-500">
          No customer reviews yet for this turf.
        </div>
      ) : (
        visibleReviews.map((rev) => (
          <div key={rev.id} className="bg-white p-6 rounded-xl shadow-xs border space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-gray-900">{rev.author}</p>
                <p className="text-xs text-gray-500">{rev.turfName} • {rev.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5 text-amber-400">
                  {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                {rev.flagged ? (
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold">
                    Flagged to Admin
                  </span>
                ) : (
                  <button
                    onClick={() => handleFlag(rev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" /> Flag
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-gray-700">{rev.comment}</p>

            {rev.reply ? (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">
                <strong>Your Reply:</strong> {rev.reply}
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  value={replyDrafts[rev.id] || ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border text-sm"
                />
                <button
                  onClick={() => submitReply(rev.id)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Reply
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
