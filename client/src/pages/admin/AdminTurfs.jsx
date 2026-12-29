import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Plus, Edit3, Power, X } from 'lucide-react';

export default function AdminTurfs() {
  const { turfs, addTurf, updateTurf, deactivateTurf } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    location: '',
    type: 'Football',
    standardRate: 1000,
    description: ''
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', location: '', type: 'Football', standardRate: 1000, description: '' });
    setModalOpen(true);
  };

  const openEdit = (turf) => {
    setEditingId(turf._id);
    setForm({
      name: turf.name,
      location: turf.location || '',
      type: turf.type || '',
      standardRate: turf.standardRate || turf.basePrice || 1000,
      description: turf.description || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      standardRate: Number(form.standardRate),
      basePrice: Number(form.standardRate)
    };
    if (editingId) {
      await updateTurf(editingId, payload);
    } else {
      await addTurf({ ...payload, photos: ['/images/download-1.jpeg'], amenities: ['Parking', 'Floodlights'], status: 'Active' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Turf & Slot Management</h2>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New Turf
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {turfs.map((turf) => (
          <div key={turf._id} className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden flex flex-col">
            <img
              src={turf.photos?.[0] || '/images/turf-life.jpeg'}
              alt={turf.name}
              onError={(e) => { e.currentTarget.src = '/images/turf-life.jpeg'; }}
              className="h-44 w-full object-cover"
            />
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-gray-900">{turf.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      turf.status === 'Inactive' ? 'bg-gray-200 text-gray-600' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {turf.status || 'Active'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{turf.location} • {turf.type}</p>
                <p className="text-sm font-bold text-emerald-700 mt-2">₹{turf.standardRate || turf.basePrice}/hr</p>
              </div>
              <div className="flex gap-2 mt-4 pt-3 border-t">
                <button
                  onClick={() => openEdit(turf)}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                {turf.status === 'Inactive' ? (
                  <button
                    onClick={() => updateTurf(turf._id, { status: 'Active' })}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" /> Activate
                  </button>
                ) : (
                  <button
                    onClick={() => deactivateTurf(turf._id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" /> Deactivate
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{editingId ? 'Edit Turf' : 'Add New Turf'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" required placeholder="Turf Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              <input type="text" required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              <input type="text" required placeholder="Sports (e.g., Football, Cricket)" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              <input type="number" required placeholder="Standard Rate (₹/hr)" value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              <textarea rows="3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer">
                {editingId ? 'Update Turf' : 'Create Turf'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
