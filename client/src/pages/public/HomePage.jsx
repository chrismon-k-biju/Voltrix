import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';

const HERO_IMAGES = [
  '/images/download-1.jpeg',
  '/images/download-2.jpeg',
  '/images/top-badminton-2024.jpeg',
  '/images/download-3.jpeg',
  '/images/download-5.jpeg'
];

const TESTIMONIALS = [
  {
    quote:
      'I never knew booking a turf could be this easy! Found the perfect futsal court near my office and booked it during lunch break. Instant confirmation and spotless pitch!',
    author: 'Priya Vardhan',
    place: 'Calicut'
  },
  {
    quote:
      'Our weekend cricket group uses VolTrix every single Saturday. Real-time slot availability and quick UPI checkout save us so many phone calls.',
    author: 'Justin Varghese',
    place: 'Alappuzha'
  },
  {
    quote:
      'Managing our 5-a-side football turf is effortless now. Bookings, peak pricing, and daily revenue are all in one clean dashboard.',
    author: 'Muhammed Afreen',
    place: 'Trivandrum'
  }
];

export default function HomePage() {
  const { turfs, bookings, reviews, adminSettings, addFeedback } = useData();
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const liveTestimonials =
    reviews.length > 0
      ? reviews.slice(0, 3).map((r) => ({
          quote: r.comment,
          author: r.author,
          place: r.turfName,
          rating: Number(r.rating) || 5
        }))
      : TESTIMONIALS.map((t) => ({ ...t, rating: 5 }));

  const activeTurfCount = turfs.filter((t) => t.status !== 'Inactive').length;
  const cityCount = (adminSettings?.cities || []).length;

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (!feedback.message.trim()) return;
    setFeedbackError('');
    setSubmitting(true);
    try {
      await addFeedback(feedback);
      setSubmitted(true);
      setFeedback({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) {
      setFeedbackError(err.message || 'Could not submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar transparent />

      {/* Hero Section */}
      <section
        className="relative min-h-screen flex items-center pt-20 pb-16 px-4 sm:px-6 lg:px-8 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(20, 32, 16, 0.84), rgba(11, 57, 41, 0.86)), url('/images/webback.jpeg')`
        }}
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-[#e3eed4] text-sm font-medium">
              Kerala’s #1 Sports Turf Booking Platform
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-[#e3eed4] leading-tight">
              Discover Turfs
              <br />
              Near You
            </h1>
            <p className="text-lg sm:text-xl text-[#e3eed4]/85 max-w-lg">
              Enjoy your game life by securing top-rated football, cricket, badminton, and multi-sport turfs near you in seconds.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/venues"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#e3eed4] text-[#0b3929] font-bold text-lg hover:bg-white transition shadow-lg"
              >
                Book a Turf <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/list-turf"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#e3eed4]/40 text-[#e3eed4] font-semibold text-lg hover:bg-white/10 transition"
              >
                List Your Turf
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full max-w-md aspect-[4/5] rounded-2xl overflow-hidden border-4 border-white/90 shadow-2xl">
              <div className="flex h-full animate-hero-slide">
                {HERO_IMAGES.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Featured turf ${i + 1}`}
                    className="w-full h-full object-cover flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Presence Section */}
      <section className="bg-[#161616] text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex justify-center">
            <img
              src="/images/group-1.png"
              alt="VolTrix Sports"
              className="max-w-md w-full rounded-2xl object-contain"
            />
          </div>
          <div className="space-y-5">
            <p className="text-sm font-bold tracking-[0.25em] text-emerald-400 uppercase">
              VolTrix Has
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              PRESENCE IN 10+
              <br />
              DISTRICTS ACROSS
              <br />
              KERALA
            </h2>
            <p className="text-gray-400 text-lg max-w-md">
              Join the largest turf management and instant booking solution with VolTrix. Real-time slots, transparent pricing, and verified arenas.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-2xl font-bold text-emerald-400">{cityCount || 10}+</p>
                <p className="text-xs text-gray-400 mt-1">Cities / Areas</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-2xl font-bold text-emerald-400">{activeTurfCount}</p>
                <p className="text-xs text-gray-400 mt-1">Active Turfs</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-2xl font-bold text-emerald-400">{bookings.length}</p>
                <p className="text-xs text-gray-400 mt-1">Total Bookings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials & Feedback Section */}
      <section className="bg-[#f4f7f2] py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Testimonials
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
              Trusted By Players Across Kerala
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {liveTestimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(t.rating || 5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-700 leading-relaxed text-sm">“{t.quote}”</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="font-bold text-gray-900">{t.author}</p>
                  <p className="text-xs text-gray-500">{t.place}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Feedback Form */}
          <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-8">
            <h4 className="text-2xl font-bold text-gray-900 text-center mb-2">Send Your Feedback</h4>
            <p className="text-sm text-gray-500 text-center mb-6">
              Help us improve VolTrix by sharing your experience or requesting a venue.
            </p>
            {submitted ? (
              <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-emerald-50 text-emerald-800 font-medium">
                <CheckCircle2 className="w-5 h-5" /> Thank you! Your feedback has been submitted.
              </div>
            ) : (
              <form onSubmit={handleFeedback} className="space-y-4">
                {feedbackError && (
                  <p className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">{feedbackError}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={feedback.name}
                    onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email"
                    value={feedback.email}
                    onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <textarea
                  rows="3"
                  required
                  placeholder="Write your feedback here..."
                  value={feedback.message}
                  onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#0b3929] text-white font-semibold hover:bg-[#105529] transition disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
