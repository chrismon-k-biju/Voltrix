import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Star } from 'lucide-react';

export default function OwnerReviews() {
  const { reviews, replyToReview } = useData();
  const [replyDrafts, setReplyDrafts] = useState({});

  const submitReply = (id) => {
    const text = (replyDrafts[id] || '').trim();
    if (!text) return;
    replyToReview(id, text);
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
      {reviews.map((rev) => (
        <div key={rev.id} className="bg-white p-6 rounded-xl shadow-xs border space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-900">{rev.author}</p>
              <p className="text-xs text-gray-500">{rev.turfName} • {rev.date}</p>
            </div>
            <div className="flex gap-0.5 text-amber-400">
              {[...Array(rev.rating)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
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
      ))}
    </div>
  );
}
