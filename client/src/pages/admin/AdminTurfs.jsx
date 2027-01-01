import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Plus, Edit3, Power, X, CheckCircle2, XCircle, Sparkles, FileCheck2, UserPlus } from 'lucide-react';
import { validateStrongPassword } from '../../utils/validation';

export default function AdminTurfs() {
  const { turfs, users, addTurf, updateTurf, deactivateTurf, createUserAccount, logAdminAction } = useData();
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [ownerMode, setOwnerMode] = useState('existing'); // 'existing' | 'new'
  const [formError, setFormError] = useState('');
  const [createdNotice, setCreatedNotice] = useState('');

  const owners = users.filter((u) => u.role === 'owner');

  const [form, setForm] = useState({
    name: '',
    location: '',
    type: 'Football',
    standardRate: 1000,
    description: '',
    ownerId: owners[0]?._id || '',
    newOwnerName: '',
    newOwnerEmail: '',
    newOwnerPhone: '',
    newOwnerPassword: ''
  });

  const pendingCount = turfs.filter((t) => t.approvalStatus === 'Pending').length;

  const visibleTurfs = turfs.filter((t) => {
    if (filterTab === 'pending') return t.approvalStatus === 'Pending';
    if (filterTab === 'approved') return t.approvalStatus !== 'Pending' && t.approvalStatus !== 'Rejected' && t.status !== 'Inactive';
    if (filterTab === 'rejected') return t.approvalStatus === 'Rejected' || t.status === 'Inactive';
    return true;
  });

  const openAdd = () => {
    setEditingId(null);
    setOwnerMode(owners.length > 0 ? 'existing' : 'new');
    setFormError('');
    setForm({
      name: '',
      location: '',
      type: 'Football',
      standardRate: 1000,
      description: '',
      ownerId: owners[0]?._id || '',
      newOwnerName: '',
      newOwnerEmail: '',
      newOwnerPhone: '',
      newOwnerPassword: ''
    });
    setModalOpen(true);
  };

  const openEdit = (turf) => {
    setEditingId(turf._id);
    setOwnerMode('existing');
    setFormError('');
    setForm({
      name: turf.name,
      location: turf.location || '',
      type: turf.type || '',
      standardRate: turf.standardRate || turf.basePrice || 1000,
      description: turf.description || '',
      ownerId: turf.ownerId || owners[0]?._id || '',
      newOwnerName: '',
      newOwnerEmail: '',
      newOwnerPhone: '',
      newOwnerPassword: ''
    });
    setModalOpen(true);
  };

  const handleApprove = async (turf) => {
    await updateTurf(turf._id, { approvalStatus: 'Approved', status: 'Active' });
    logAdminAction('Approved Venue', turf.name, `Verified doc ${turf.verificationInfo?.documentRef || 'N/A'}`);
  };

  const handleReject = async (turf) => {
    await updateTurf(turf._id, { approvalStatus: 'Rejected', status: 'Inactive' });
    logAdminAction('Rejected Venue', turf.name, 'Listing rejected during verification');
  };

  const handleToggleFeatured = async (turf) => {
    const next = !turf.featured;
    await updateTurf(turf._id, { featured: next });
    logAdminAction(next ? 'Featured Venue' : 'Unfeatured Venue', turf.name, 'Updated homepage/venues banner');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      let assignedOwnerId = form.ownerId;
      let assignedOwnerEmail = owners.find((o) => o._id === form.ownerId)?.email || '';

      if (!editingId && ownerMode === 'new') {
        if (!form.newOwnerName.trim() || !form.newOwnerEmail.trim() || !form.newOwnerPhone.trim() || !form.newOwnerPassword) {
          setFormError('Please fill in all new turf owner account fields.');
          return;
        }
        const pwdErr = validateStrongPassword(form.newOwnerPassword);
        if (pwdErr) {
          setFormError(pwdErr);
          return;
        }
        const createdOwner = await createUserAccount({
          name: form.newOwnerName,
          email: form.newOwnerEmail,
          phone: form.newOwnerPhone,
          password: form.newOwnerPassword,
          role: 'owner'
        });
        assignedOwnerId = createdOwner._id;
        assignedOwnerEmail = createdOwner.email;
      }

      const payload = {
        name: form.name,
        location: form.location,
        type: form.type,
        description: form.description,
        standardRate: Number(form.standardRate),
        basePrice: Number(form.standardRate),
        ownerId: assignedOwnerId,
        ownerEmail: assignedOwnerEmail
      };

      if (editingId) {
        await updateTurf(editingId, payload);
      } else {
        await addTurf({
          ...payload,
          approvalStatus: 'Approved',
          photos: ['/images/download-1.jpeg'],
          amenities: ['Parking', 'Floodlights'],
          status: 'Active'
        });
        logAdminAction('Added Turf for Owner', form.name, `Assigned to ${assignedOwnerEmail || assignedOwnerId}`);
        if (ownerMode === 'new') {
          setCreatedNotice(`Turf "${form.name}" created and assigned to new owner account (${assignedOwnerEmail}). They can now sign in at /login to manage it.`);
        } else {
          setCreatedNotice(`Turf "${form.name}" created and assigned to ${assignedOwnerEmail || 'selected owner'}.`);
        }
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save turf.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Turf Onboarding & Verification</h2>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Turf for Owner
        </button>
      </div>

      {createdNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between gap-3">
          <span>{createdNotice}</span>
          <button onClick={() => setCreatedNotice('')} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Verification Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${turfs.length})` },
          { id: 'pending', label: `Pending Verification (${pendingCount})` },
          { id: 'approved', label: 'Approved & Live' },
          { id: 'rejected', label: 'Rejected / Suspended' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilterTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition ${
              filterTab === t.id
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-gray-600 border hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleTurfs.map((turf) => {
          const owner = users.find((u) => u._id === turf.ownerId || (turf.ownerEmail && u.email?.toLowerCase() === turf.ownerEmail.toLowerCase()));
          return (
            <div key={turf._id} className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden flex flex-col">
              <div className="relative">
                <img
                  src={turf.photos?.[0] || '/images/turf-life.jpeg'}
                  alt={turf.name}
                  onError={(e) => { e.currentTarget.src = '/images/turf-life.jpeg'; }}
                  className="h-44 w-full object-cover"
                />
                {turf.featured && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 text-[11px] font-bold">
                    <Sparkles className="w-3 h-3" /> Featured
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-gray-900">{turf.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        turf.approvalStatus === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : turf.approvalStatus === 'Rejected' || turf.status === 'Inactive'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {turf.approvalStatus === 'Pending'
                        ? 'Pending'
                        : turf.approvalStatus === 'Rejected'
                        ? 'Rejected'
                        : turf.status || 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{turf.location} • {turf.type}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Owner: <span className="font-semibold">{owner ? `${owner.name} (${owner.email})` : turf.ownerEmail || 'Unassigned'}</span>
                  </p>
                  <p className="text-sm font-bold text-emerald-700 mt-2">₹{turf.standardRate || turf.basePrice}/hr</p>

                  {turf.verificationInfo && (
                    <div className="mt-3 p-2.5 rounded-lg bg-gray-50 border text-[11px] text-gray-600 space-y-0.5">
                      <p className="font-semibold text-gray-700 flex items-center gap-1">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" /> Verification Details
                      </p>
                      <p>Doc Ref: <span className="font-mono">{turf.verificationInfo.documentRef}</span></p>
                      <p>Bank/UPI: <span className="font-mono">{turf.verificationInfo.bankUpi}</span></p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t">
                  {turf.approvalStatus === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(turf)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(turf)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(turf)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleToggleFeatured(turf)}
                      className={`flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        turf.featured ? 'bg-amber-100 text-amber-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" /> {turf.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    {turf.status === 'Inactive' ? (
                      <button
                        onClick={() => handleApprove(turf)}
                        className="px-2.5 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                        title="Activate"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          deactivateTurf(turf._id);
                          logAdminAction('Suspended Venue', turf.name, 'Deactivated venue listing');
                        }}
                        className="px-2.5 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold cursor-pointer"
                        title="Suspend"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Turf Modal with Owner Account Creation */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{editingId ? 'Edit Turf' : 'Add New Turf for Owner'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            {formError && (
              <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Owner Assignment */}
              <div className="p-3.5 rounded-xl bg-gray-50 border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-gray-600 flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-emerald-700" /> Turf Owner
                  </span>
                  {!editingId && (
                    <div className="flex bg-white border rounded-lg p-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setOwnerMode('existing')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${ownerMode === 'existing' ? 'bg-emerald-700 text-white' : 'text-gray-600'}`}
                      >
                        Existing Owner
                      </button>
                      <button
                        type="button"
                        onClick={() => setOwnerMode('new')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${ownerMode === 'new' ? 'bg-emerald-700 text-white' : 'text-gray-600'}`}
                      >
                        Create New Owner
                      </button>
                    </div>
                  )}
                </div>

                {ownerMode === 'existing' || editingId ? (
                  <select
                    required
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
                  >
                    <option value="">Select Turf Owner</option>
                    {owners.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name} ({o.email})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Owner Full Name"
                      value={form.newOwnerName}
                      onChange={(e) => setForm({ ...form, newOwnerName: e.target.value })}
                      className="px-3 py-2 rounded-lg border bg-white text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Owner Phone"
                      value={form.newOwnerPhone}
                      onChange={(e) => setForm({ ...form, newOwnerPhone: e.target.value })}
                      className="px-3 py-2 rounded-lg border bg-white text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Owner Login Email"
                      value={form.newOwnerEmail}
                      onChange={(e) => setForm({ ...form, newOwnerEmail: e.target.value })}
                      className="px-3 py-2 rounded-lg border bg-white text-sm"
                    />
                    <input
                      type="password"
                      required
                      placeholder="Strong Password (Aa1@...)"
                      value={form.newOwnerPassword}
                      onChange={(e) => setForm({ ...form, newOwnerPassword: e.target.value })}
                      className="px-3 py-2 rounded-lg border bg-white text-sm"
                    />
                    <p className="sm:col-span-2 text-[11px] text-gray-500">
                      Password must be 8+ chars with uppercase, lowercase, number, and special character.
                    </p>
                  </div>
                )}
              </div>

              {/* Turf Details */}
              <div className="space-y-3">
                <input type="text" required placeholder="Turf Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" required placeholder="Location (e.g., Kochi, Kerala)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
                  <input type="text" required placeholder="Sports (e.g., Football, Cricket)" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
                </div>
                <input type="number" required placeholder="Standard Rate (₹/hr)" value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
                <textarea rows="3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>

              <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer">
                {editingId ? 'Update Turf' : ownerMode === 'new' ? 'Create Owner & Publish Turf' : 'Create & Assign Turf'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
