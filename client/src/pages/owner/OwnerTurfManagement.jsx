import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { CheckCircle2, Upload } from 'lucide-react';

const ALL_AMENITIES = ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms', 'Cafeteria', 'Locker Room', 'Shower'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function OwnerTurfManagement() {
  const { activeTurf } = useOutletContext();
  const { updateTurf } = useData();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: '',
    location: '',
    locationPin: '',
    type: '',
    surfaceType: 'Artificial',
    pitchesText: '',
    description: '',
    slotDuration: 60,
    openTime: '06:00',
    closeTime: '22:00',
    standardRate: 1000,
    peakRate: 1400,
    peakDays: ['Sat', 'Sun'],
    peakStart: '18:00',
    peakEnd: '22:00',
    floodlightCharge: 0,
    cancellationPolicyHours: 6,
    amenities: [],
    photo: ''
  });

  useEffect(() => {
    if (activeTurf) {
      setForm({
        name: activeTurf.name || '',
        location: activeTurf.location || '',
        locationPin: activeTurf.locationPin || '',
        type: activeTurf.type || '',
        surfaceType: activeTurf.surfaceType || 'Artificial',
        pitchesText: (activeTurf.pitches || ['Main Pitch']).join(', '),
        description: activeTurf.description || '',
        slotDuration: activeTurf.slotDuration || 60,
        openTime: activeTurf.operatingHours?.open || '06:00',
        closeTime: activeTurf.operatingHours?.close || '22:00',
        standardRate: activeTurf.standardRate || activeTurf.basePrice || 1000,
        peakRate: activeTurf.peakPricingRule?.rate || 1400,
        peakDays: activeTurf.peakPricingRule?.days || ['Sat', 'Sun'],
        peakStart: activeTurf.peakPricingRule?.startTime || '18:00',
        peakEnd: activeTurf.peakPricingRule?.endTime || '22:00',
        floodlightCharge: activeTurf.floodlightCharge || 0,
        cancellationPolicyHours: activeTurf.cancellationPolicyHours ?? 6,
        amenities: activeTurf.amenities || [],
        photo: activeTurf.photos?.[0] || ''
      });
    }
  }, [activeTurf]);

  if (!activeTurf) return <p className="text-gray-500">No turf selected.</p>;

  const toggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item]
    }));
  };

  const togglePeakDay = (day) => {
    setForm((prev) => ({
      ...prev,
      peakDays: prev.peakDays.includes(day)
        ? prev.peakDays.filter((d) => d !== day)
        : [...prev.peakDays, day]
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const pitches = form.pitchesText.split(',').map((p) => p.trim()).filter(Boolean);
    await updateTurf(activeTurf._id, {
      name: form.name,
      location: form.location,
      locationPin: form.locationPin,
      type: form.type,
      surfaceType: form.surfaceType,
      pitches: pitches.length > 0 ? pitches : ['Main Pitch'],
      description: form.description,
      slotDuration: Number(form.slotDuration),
      operatingHours: { open: form.openTime, close: form.closeTime },
      standardRate: Number(form.standardRate),
      basePrice: Number(form.standardRate),
      floodlightCharge: Number(form.floodlightCharge),
      cancellationPolicyHours: Number(form.cancellationPolicyHours),
      amenities: form.amenities,
      photos: form.photo ? [form.photo] : activeTurf.photos,
      peakPricingRule: {
        days: form.peakDays,
        startTime: form.peakStart,
        endTime: form.peakEnd,
        rate: Number(form.peakRate)
      }
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-xs border max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-gray-900">Manage Turf, Pitches & Pricing Rules</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          activeTurf.approvalStatus === 'Pending'
            ? 'bg-amber-100 text-amber-800'
            : activeTurf.approvalStatus === 'Rejected'
            ? 'bg-red-100 text-red-700'
            : 'bg-emerald-100 text-emerald-700'
        }`}>
          Status: {activeTurf.approvalStatus || 'Approved'}
        </span>
      </div>

      {/* Basic Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Venue Name</label>
          <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Location</label>
          <input type="text" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Sports</label>
          <input type="text" required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Surface Type</label>
          <select value={form.surfaceType} onChange={(e) => setForm({ ...form, surfaceType: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm bg-white">
            <option value="Artificial">Artificial Turf</option>
            <option value="Natural">Natural Grass</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Pitches (comma-separated)</label>
          <input type="text" value={form.pitchesText} onChange={(e) => setForm({ ...form, pitchesText: e.target.value })} placeholder="Turf A - 5s, Turf B - 7s" className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Location Pin (Google Maps URL)</label>
          <input type="url" value={form.locationPin} onChange={(e) => setForm({ ...form, locationPin: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
      </div>

      {/* Operating Hours & Slot Rules */}
      <div className="pt-4 border-t space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Operating Hours & Slot Rules</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Open Time</label>
            <input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Close Time</label>
            <input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Slot Duration</label>
            <select value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border text-sm bg-white">
              <option value={30}>30 mins</option>
              <option value={60}>60 mins</option>
              <option value={90}>90 mins</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Cancel Window (hrs)</label>
            <input type="number" min="0" value={form.cancellationPolicyHours} onChange={(e) => setForm({ ...form, cancellationPolicyHours: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
        </div>
      </div>

      {/* Dynamic Pricing */}
      <div className="pt-4 border-t space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Dynamic Pricing & Floodlights</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Standard Rate (₹/slot)</label>
            <input type="number" required value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Peak Rate (₹/slot)</label>
            <input type="number" required value={form.peakRate} onChange={(e) => setForm({ ...form, peakRate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Floodlight Charge (₹ after 6 PM)</label>
            <input type="number" min="0" value={form.floodlightCharge} onChange={(e) => setForm({ ...form, floodlightCharge: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Peak Start</label>
            <input type="time" value={form.peakStart} onChange={(e) => setForm({ ...form, peakStart: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Peak End</label>
            <input type="time" value={form.peakEnd} onChange={(e) => setForm({ ...form, peakEnd: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Peak Days</label>
            <div className="flex flex-wrap gap-1">
              {WEEKDAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => togglePeakDay(d)}
                  className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                    form.peakDays.includes(d) ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Photo & Description */}
      <div className="pt-4 border-t space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Venue Photo</label>
          <div className="flex flex-wrap items-center gap-4">
            {form.photo && <img src={form.photo} alt={form.name} className="w-28 h-20 object-cover rounded-lg border" />}
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-gray-50 hover:bg-gray-100 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-emerald-700" /> Upload New Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
          <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">Amenities</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALL_AMENITIES.map((a) => (
              <label key={a} className="flex items-center gap-2 p-2.5 rounded-lg border bg-gray-50 text-xs sm:text-sm cursor-pointer">
                <input type="checkbox" checked={form.amenities.includes(a)} onChange={() => toggleAmenity(a)} />
                {a}
              </label>
            ))}
          </div>
        </div>
      </div>

      {saved && (
        <p className="text-sm text-emerald-700 font-medium flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> Turf settings & pricing rules saved!
        </p>
      )}

      <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer">
        Save Changes
      </button>
    </form>
  );
}
