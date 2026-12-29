import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { CheckCircle2 } from 'lucide-react';

const AMENITY_OPTIONS = ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms', 'Cafeteria', 'Locker Room'];

export default function ListTurfPage() {
  const { addTurf } = useData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    location: '',
    type: 'Football',
    standardRate: 1000,
    peakRate: 1400,
    description: '',
    amenities: ['Floodlights', 'Parking']
  });
  const [submitted, setSubmitted] = useState(false);

  const toggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addTurf({
      name: form.name,
      location: form.location,
      type: form.type,
      description: form.description,
      amenities: form.amenities,
      photos: ['/images/download-2.jpeg'],
      slotDuration: 60,
      standardRate: Number(form.standardRate),
      basePrice: Number(form.standardRate),
      peakPricingRule: {
        days: ['Sat', 'Sun'],
        startTime: '18:00',
        endTime: '22:00',
        rate: Number(form.peakRate)
      },
      status: 'Active'
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {submitted ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900">Turf Listed Successfully!</h1>
            <p className="text-gray-500 mt-2 mb-6">
              Your venue is now live on VolTrix and ready to accept bookings.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => navigate('/venues')}
                className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold cursor-pointer"
              >
                View on Venues Page
              </button>
              <button
                onClick={() => navigate('/owner')}
                className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-800 font-semibold cursor-pointer"
              >
                Go to Owner Portal
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">List Your Turf on VolTrix</h1>
            <p className="text-gray-500 text-sm mb-6">
              Fill out your venue details to start receiving online bookings from players across Kerala.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Turf Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Arena 7 Football Turf"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location / City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kochi, Kerala"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sports Supported</label>
                  <input
                    type="text"
                    required
                    placeholder="Football, Cricket"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Standard Rate (₹/hr)</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={form.standardRate}
                    onChange={(e) => setForm({ ...form, standardRate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Peak Rate (₹/hr)</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={form.peakRate}
                    onChange={(e) => setForm({ ...form, peakRate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe pitch quality, dimensions, lighting, etc."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((item) => {
                    const checked = form.amenities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleAmenity(item)}
                        className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition cursor-pointer ${
                          checked
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0b3929] text-white font-bold hover:bg-[#105529] transition cursor-pointer"
              >
                Submit & Publish Turf
              </button>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
