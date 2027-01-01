import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, Upload } from 'lucide-react';

const AMENITY_OPTIONS = ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms', 'Cafeteria', 'Locker Room'];

export default function ListTurfPage() {
  const { addTurf, adminSettings } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    location: '',
    locationPin: '',
    type: 'Football',
    surfaceType: 'Artificial',
    pitchesText: 'Turf A - 5s, Turf B - 7s',
    slotDuration: 60,
    openTime: '06:00',
    closeTime: '22:00',
    standardRate: 1000,
    peakRate: 1400,
    floodlightCharge: 150,
    cancellationPolicyHours: adminSettings?.defaultCancellationHours || 6,
    documentRef: '',
    bankUpi: '',
    description: '',
    amenities: ['Floodlights', 'Parking'],
    photoPreview: ''
  });
  const [submittedTurf, setSubmittedTurf] = useState(null);

  const toggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item]
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photoPreview: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const pitches = form.pitchesText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    const saved = await addTurf({
      ownerId: user?._id,
      ownerEmail: user?.email,
      name: form.name,
      location: form.location,
      locationPin: form.locationPin,
      type: form.type,
      surfaceType: form.surfaceType,
      pitches: pitches.length > 0 ? pitches : ['Main Pitch'],
      description: form.description,
      amenities: form.amenities,
      photos: [form.photoPreview || '/images/download-2.jpeg'],
      slotDuration: Number(form.slotDuration),
      operatingHours: { open: form.openTime, close: form.closeTime },
      standardRate: Number(form.standardRate),
      basePrice: Number(form.standardRate),
      floodlightCharge: Number(form.floodlightCharge),
      cancellationPolicyHours: Number(form.cancellationPolicyHours),
      peakPricingRule: {
        days: ['Sat', 'Sun'],
        startTime: '18:00',
        endTime: '22:00',
        rate: Number(form.peakRate)
      },
      verificationInfo: {
        documentRef: form.documentRef || 'Submitted via Owner Portal',
        bankUpi: form.bankUpi || 'Pending'
      }
    });
    setSubmittedTurf(saved);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {submittedTurf ? (
          <div className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-sm border border-gray-100">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900">
              {submittedTurf.approvalStatus === 'Pending'
                ? 'Turf Submitted for Verification!'
                : 'Turf Listed Successfully!'}
            </h1>
            <p className="text-gray-500 mt-2 mb-6 text-sm">
              {submittedTurf.approvalStatus === 'Pending'
                ? 'Our Admin team will review your venue details, photos, and bank/UPI info before publishing it live.'
                : 'Your venue is now live on VolTrix and ready to accept bookings.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => navigate('/owner')}
                className="px-6 py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold cursor-pointer"
              >
                Go to Owner Portal
              </button>
              <button
                onClick={() => navigate('/venues')}
                className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-800 font-semibold cursor-pointer"
              >
                Browse Venues
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">List Your Turf on VolTrix</h1>
            <p className="text-gray-500 text-sm mb-6">
              Add your venue, pitches, pricing rules, and verification details to get started.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Venue Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Arena 7 Football Turf"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Location / City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kochi, Kerala"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Sports Supported</label>
                  <input
                    type="text"
                    required
                    placeholder="Football, Cricket"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Surface Type</label>
                  <select
                    value={form.surfaceType}
                    onChange={(e) => setForm({ ...form, surfaceType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white"
                  >
                    <option value="Artificial">Artificial Turf</option>
                    <option value="Natural">Natural Grass</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Slot Duration</label>
                  <select
                    value={form.slotDuration}
                    onChange={(e) => setForm({ ...form, slotDuration: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white"
                  >
                    <option value={30}>30 mins</option>
                    <option value={60}>60 mins</option>
                    <option value={90}>90 mins</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Pitches (comma-separated)</label>
                  <input
                    type="text"
                    value={form.pitchesText}
                    onChange={(e) => setForm({ ...form, pitchesText: e.target.value })}
                    placeholder="Turf A - 5s, Turf B - 7s"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Google Maps Location Pin URL</label>
                  <input
                    type="url"
                    value={form.locationPin}
                    onChange={(e) => setForm({ ...form, locationPin: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Standard (₹/hr)</label>
                  <input type="number" required min="100" value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Peak (₹/hr)</label>
                  <input type="number" required min="100" value={form.peakRate} onChange={(e) => setForm({ ...form, peakRate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Floodlights (₹)</label>
                  <input type="number" min="0" value={form.floodlightCharge} onChange={(e) => setForm({ ...form, floodlightCharge: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Cancel Window (hrs)</label>
                  <input type="number" min="0" value={form.cancellationPolicyHours} onChange={(e) => setForm({ ...form, cancellationPolicyHours: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Ownership Doc / License ID</label>
                  <input type="text" required placeholder="e.g., KL-EKM-2026-102" value={form.documentRef} onChange={(e) => setForm({ ...form, documentRef: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Payout Bank / UPI ID</label>
                  <input type="text" required placeholder="venue@okaxis" value={form.bankUpi} onChange={(e) => setForm({ ...form, bankUpi: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Venue Photo</label>
                <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:bg-gray-100 text-sm text-gray-600">
                  <Upload className="w-4 h-4 text-emerald-700" />
                  <span>{form.photoPreview ? 'Photo uploaded (click to change)' : 'Upload venue photo (JPG/PNG)'}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {form.photoPreview && (
                  <img src={form.photoPreview} alt="Preview" className="mt-2 h-32 w-52 object-cover rounded-xl border" />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe pitch quality, dimensions, lighting, etc."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((item) => {
                    const checked = form.amenities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleAmenity(item)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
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
                Submit Venue Listing
              </button>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
