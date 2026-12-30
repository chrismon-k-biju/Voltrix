import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Search, Eye, X } from 'lucide-react';

export default function AdminUsers() {
  const { users, bookings, updateUser, logAdminAction } = useData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState(null);
  const [commType, setCommType] = useState('default');
  const [commVal, setCommVal] = useState(10);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return users.filter((u) => {
      const matchQ = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      return matchQ && matchRole;
    });
  }, [users, search, roleFilter]);

  const toggleStatus = (u) => {
    const next = u.status === 'Suspended' ? 'Active' : 'Suspended';
    updateUser(u._id, { status: next });
    logAdminAction(next === 'Suspended' ? 'Suspended User' : 'Activated User', u.email, `Status set to ${next}`);
    if (selectedUser?._id === u._id) setSelectedUser({ ...selectedUser, status: next });
  };

  const changeRole = (u, newRole) => {
    updateUser(u._id, { role: newRole });
    logAdminAction('Changed User Role', u.email, `Role changed from ${u.role} to ${newRole}`);
    if (selectedUser?._id === u._id) setSelectedUser({ ...selectedUser, role: newRole });
  };

  const openProfile = (u) => {
    setSelectedUser(u);
    if (u.commissionOverride?.value != null) {
      setCommType(u.commissionOverride.type);
      setCommVal(u.commissionOverride.value);
    } else {
      setCommType('default');
      setCommVal(10);
    }
  };

  const saveCommissionOverride = () => {
    if (!selectedUser) return;
    const override = commType === 'default' ? null : { type: commType, value: Number(commVal) };
    updateUser(selectedUser._id, { commissionOverride: override });
    logAdminAction(
      'Updated Owner Commission',
      selectedUser.email,
      override ? `${override.type === 'flat' ? `₹${override.value} flat` : `${override.value}%`}` : 'Reset to global default'
    );
    setSelectedUser({ ...selectedUser, commissionOverride: override });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">User, Owner & Role Management</h2>

      <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Roles</option>
          <option value="user">Players</option>
          <option value="owner">Owners</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold text-gray-900">{u.name}</td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3 text-gray-600">{u.phone}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u, e.target.value)}
                    className="px-2 py-1 rounded-lg border bg-gray-50 text-xs font-semibold uppercase"
                  >
                    <option value="user">user</option>
                    <option value="owner">owner</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.status === 'Suspended' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {u.status || 'Active'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-3">
                  <button
                    onClick={() => openProfile(u)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Manage
                  </button>
                  <button
                    onClick={() => toggleStatus(u)}
                    className={`text-xs font-semibold hover:underline cursor-pointer ${
                      u.status === 'Suspended' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {u.status === 'Suspended' ? 'Activate' : 'Suspend'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* User Profile & Commission Override Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Manage Account</h3>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-1.5 text-sm">
              <p><span className="text-gray-500">Name:</span> <strong>{selectedUser.name}</strong></p>
              <p><span className="text-gray-500">Email:</span> {selectedUser.email}</p>
              <p><span className="text-gray-500">Phone:</span> {selectedUser.phone}</p>
              <p><span className="text-gray-500">Role:</span> <span className="uppercase font-semibold">{selectedUser.role}</span></p>
              <p><span className="text-gray-500">Status:</span> {selectedUser.status}</p>
            </div>

            {selectedUser.role === 'owner' && (
              <div className="p-3.5 rounded-xl bg-gray-50 border space-y-2.5">
                <p className="text-xs font-bold uppercase text-gray-600">Per-Owner Commission Override</p>
                <div className="flex gap-2">
                  <select
                    value={commType}
                    onChange={(e) => setCommType(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border bg-white text-xs"
                  >
                    <option value="default">Use Global Default</option>
                    <option value="percent">Custom %</option>
                    <option value="flat">Flat ₹ per booking</option>
                  </select>
                  {commType !== 'default' && (
                    <input
                      type="number"
                      min="0"
                      value={commVal}
                      onChange={(e) => setCommVal(e.target.value)}
                      className="w-24 px-2.5 py-1.5 rounded-lg border text-xs"
                    />
                  )}
                </div>
                <button
                  onClick={saveCommissionOverride}
                  className="w-full py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Commission Rule
                </button>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase text-gray-400 mb-2">Recent Bookings</h4>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {bookings.filter((b) => b.customerPhone === selectedUser.phone).length === 0 ? (
                  <p className="text-xs text-gray-400">No bookings recorded for this user.</p>
                ) : (
                  bookings
                    .filter((b) => b.customerPhone === selectedUser.phone)
                    .map((b) => (
                      <div key={b._id} className="p-2.5 rounded-lg bg-gray-50 text-xs flex justify-between">
                        <span>{b.turfName} ({b.date})</span>
                        <span className="font-bold">₹{b.price}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
