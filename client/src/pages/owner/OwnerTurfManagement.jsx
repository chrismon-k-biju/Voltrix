import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { CheckCircle2 } from 'lucide-react';

const ALL_AMENITIES = ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms', 'Cafeteria', 'Locker Room', 'Shower'];

export default function OwnerTurfManagement() {
  const { activeTurf } = useOutletContext();
  const { updateTurf } = useData();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: '',
    location: '',
    type: '',
    description: '',
    standardRate: 1000,
    peakRate: 1400,
    amenities: []
  });

  useEffect(() => {
    if (activeTurf) {
      setForm({
        name: activeTurf.name || '',
        location: activeTurf.location || '',
        type: activeTurf.type || '',
        description: activeTurf.description || '',
        standardRate: activeTurf.standardRate || activeTurf.basePrice || 1000,
        peakRate: activeTurf.peakPricingRule?.rate || 1400,
        amenities: activeTurf.amenities || []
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

  const handleSave = async (e) => {
    e.preventDefault();
    await updateTurf(activeTurf._id, {
      name: form.name,
      location: form.location,
      type: form.type,
      description: form.description,
      standardRate: Number(form.standardRate),
      basePrice: Number(form.standardRate),
      amenities: form.amenities,
      peakPricingRule: {
        ...(activeTurf.peakPricingRule || { days: ['Sat', 'Sun'], startTime: '18:00', endTime: '22:00' }),
        rate: Number(form.peakRate)
      }
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-xs border max-w-3xl space-y-5">
      <h2 className="text-xl font-bold text-gray-900">Manage Turf Details & Pricing</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Turf Name</label>
          <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Location</label>
          <input type="text" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Sports</label>
          <input type="text" required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Standard Rate (₹/hr)</label>
          <input type="number" required value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Peak Rate (₹/hr)</label>
          <input type="number" required value={form.peakRate} onChange={(e) => setForm({ ...form, peakRate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
        <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-2">Amenities</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_AMENITIES.map((a) => (
            <label key={a} className="flex items-center gap-2 p-2.5 rounded-lg border bg-gray-50 text-sm cursor-pointer">
              <input type="checkbox" checked={form.amenities.includes(a)} onChange={() => toggleAmenity(a)} />
              {a}
            </label>
          ))}
        </div>
      </div>

      {saved && (
        <p className="text-sm text-emerald-700 font-medium flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> Turf details updated!
        </p>
      )}

      <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer">
        Save Changes
      </button>
    </form>
  );
}
