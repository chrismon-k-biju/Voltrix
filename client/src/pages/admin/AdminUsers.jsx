import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Search, Eye, X } from 'lucide-react';

export default function AdminUsers() {
  const { users, bookings, updateUser } = useData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState(null);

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
    if (selectedUser?._id === u._id) setSelectedUser({ ...selectedUser, status: next });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">User Management</h2>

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
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 uppercase">
                    {u.role}
                  </span>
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
                    onClick={() => setSelectedUser(u)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Profile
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

      {/* User Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">User Profile</h3>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-sm mb-4">
              <p><span className="text-gray-500">Name:</span> <strong>{selectedUser.name}</strong></p>
              <p><span className="text-gray-500">Email:</span> {selectedUser.email}</p>
              <p><span className="text-gray-500">Phone:</span> {selectedUser.phone}</p>
              <p><span className="text-gray-500">Role:</span> <span className="uppercase font-semibold">{selectedUser.role}</span></p>
              <p><span className="text-gray-500">Status:</span> {selectedUser.status}</p>
            </div>
            <h4 className="text-xs font-bold uppercase text-gray-400 mb-2">Recent Bookings</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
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
      )}
    </div>
  );
}
