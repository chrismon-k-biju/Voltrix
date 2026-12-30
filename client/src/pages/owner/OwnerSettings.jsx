import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CheckCircle2 } from 'lucide-react';

export default function OwnerSettings() {
  const { user, updateCurrentUser } = useAuth();
  const { updateUser } = useData();
  const storageKey = `voltrix_owner_settings_${user?._id || 'default'}`;

  const [form, setForm] = useState(() => {
    let savedPrefs = {};
    try {
      savedPrefs = JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch {
      savedPrefs = {};
    }
    return {
      name: user?.name || 'Turf Owner',
      phone: user?.phone || '9876543211',
      upiPayoutId: savedPrefs.upiPayoutId || 'owner@okaxis',
      emailAlerts: savedPrefs.emailAlerts ?? true
    };
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, name: user.name || prev.name, phone: user.phone || prev.phone }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const profileUpdates = { name: form.name.trim(), phone: form.phone.trim() };
    updateCurrentUser(profileUpdates);
    if (user?._id) {
      await updateUser(user._id, profileUpdates);
    }
    localStorage.setItem(
      storageKey,
      JSON.stringify({ upiPayoutId: form.upiPayoutId.trim(), emailAlerts: form.emailAlerts })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-xs border max-w-xl space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Owner Portal Settings</h2>
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Owner Name</label>
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Phone</label>
        <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Payout UPI / Account</label>
        <input type="text" value={form.upiPayoutId} onChange={(e) => setForm({ ...form, upiPayoutId: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={form.emailAlerts} onChange={(e) => setForm({ ...form, emailAlerts: e.target.checked })} />
        Receive instant booking alerts
      </label>

      {saved && (
        <p className="text-sm text-emerald-700 flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-4 h-4" /> Settings updated!
        </p>
      )}
      <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold cursor-pointer">
        Save Settings
      </button>
    </form>
  );
}
