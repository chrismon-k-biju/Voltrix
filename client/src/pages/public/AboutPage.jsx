import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';

export default function AboutPage() {
  const { turfs, bookings, reviews, adminSettings } = useData();
  const activeTurfs = turfs.filter((t) => t.status !== 'Inactive').length;
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : '4.9';
  const cityCount = (adminSettings?.cities || []).length;
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700 mb-3">About VolTrix</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">
            Connecting Players & Sports Venues Effortlessly.
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-4">
            VolTrix was created to take the friction out of organizing local sports. Whether you are booking a 5-a-side
            football match, box cricket session, or badminton court, VolTrix brings real-time slot availability,
            transparent pricing, and instant confirmations together in one place.
          </p>
          <p className="text-lg text-gray-600 leading-relaxed">
            For turf owners, our dedicated Owner Portal simplifies schedule management, peak-hour pricing, payouts,
            and customer reviews—helping local arenas grow their community across Kerala.
          </p>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <img
            src="/images/agile-work.jpeg"
            alt="VolTrix Team"
            className="w-full h-80 sm:h-96 object-cover rounded-2xl shadow-md"
          />
        </div>

        <section className="bg-[#0b3929] text-white my-16 py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <blockquote className="text-2xl sm:text-3xl font-semibold italic leading-relaxed">
              “Great games start long before kickoff—they start when finding a pitch is effortless.”
            </blockquote>
            <p className="mt-4 text-emerald-300 font-medium">— Team VolTrix</p>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">VolTrix by the Numbers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { number: `${cityCount || 6}+`, label: 'Cities Covered in Kerala' },
              { number: `${activeTurfs}`, label: 'Verified Sports Arenas' },
              { number: `${bookings.length}`, label: 'Turf Bookings Recorded' },
              { number: `${avgRating}/5`, label: 'Average Player Rating' }
            ].map((stat, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center">
                <p className="text-3xl font-extrabold text-emerald-700">{stat.number}</p>
                <p className="text-sm text-gray-600 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/venues"
              className="inline-block px-8 py-3.5 rounded-full bg-[#0b3929] text-white font-semibold hover:bg-[#105529] transition"
            >
              Explore Available Turfs
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
