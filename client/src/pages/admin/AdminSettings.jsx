import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { Bell, CheckCircle2, Plus, X } from 'lucide-react';

export default function AdminSettings() {
  const { notifications, markAllNotificationsRead, adminSettings, updateAdminSettings } = useData();
  const [settings, setSettings] = useState(adminSettings);
  const [newSport, setNewSport] = useState('');
  const [newCity, setNewCity] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(adminSettings);
  }, [adminSettings]);

  const handleSave = (e) => {
    e.preventDefault();
    updateAdminSettings({
      ...settings,
      commissionRate: Number(settings.commissionRate),
      defaultCancellationHours: Number(settings.defaultCancellationHours)
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const addSport = () => {
    const val = newSport.trim();
    if (!val || (settings.sportCategories || []).includes(val)) return;
    setSettings({ ...settings, sportCategories: [...(settings.sportCategories || []), val] });
    setNewSport('');
  };

  const removeSport = (item) => {
    setSettings({ ...settings, sportCategories: (settings.sportCategories || []).filter((s) => s !== item) });
  };

  const addCity = () => {
    const val = newCity.trim();
    if (!val || (settings.cities || []).includes(val)) return;
    setSettings({ ...settings, cities: [...(settings.cities || []), val] });
    setNewCity('');
  };

  const removeCity = (item) => {
    setSettings({ ...settings, cities: (settings.cities || []).filter((c) => c !== item) });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Platform Configuration */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-xs border space-y-5 h-fit">
        <h2 className="text-xl font-bold text-gray-900">Platform-Wide Configuration</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Platform Name</label>
            <input type="text" value={settings.platformName} onChange={(e) => setSettings({ ...settings, platformName: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Support Email</label>
            <input type="email" value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Commission Type</label>
            <select
              value={settings.commissionType || 'percent'}
              onChange={(e) => setSettings({ ...settings, commissionType: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border text-sm bg-white"
            >
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat Fee (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Commission ({settings.commissionType === 'flat' ? '₹' : '%'})
            </label>
            <input type="number" min="0" value={settings.commissionRate} onChange={(e) => setSettings({ ...settings, commissionRate: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Default Cancel Window (hrs)</label>
            <input type="number" min="0" value={settings.defaultCancellationHours ?? 6} onChange={(e) => setSettings({ ...settings, defaultCancellationHours: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
        </div>

        {/* Sport Categories */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">Sport Categories</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(settings.sportCategories || []).map((s) => (
              <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                {s}
                <button type="button" onClick={() => removeSport(s)} className="hover:text-red-600 cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" placeholder="Add sport (e.g., Futsal)" value={newSport} onChange={(e) => setNewSport(e.target.value)} className="flex-1 px-3 py-1.5 rounded-lg border text-sm" />
            <button type="button" onClick={addSport} className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Cities / Areas */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">Supported Cities / Areas</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(settings.cities || []).map((c) => (
              <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-semibold">
                {c}
                <button type="button" onClick={() => removeCity(c)} className="hover:text-red-600 cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" placeholder="Add city (e.g., Kollam, Kerala)" value={newCity} onChange={(e) => setNewCity(e.target.value)} className="flex-1 px-3 py-1.5 rounded-lg border text-sm" />
            <button type="button" onClick={addCity} className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={settings.autoApproveTurfs} onChange={(e) => setSettings({ ...settings, autoApproveTurfs: e.target.checked })} />
          Auto-approve new turf listings (skip verification queue)
        </label>

        {saved && (
          <p className="text-sm text-emerald-700 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Platform configuration saved!
          </p>
        )}

        <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">
          Save Configuration
        </button>
      </form>

      {/* Notifications Center */}
      <div className="bg-white p-6 rounded-xl shadow-xs border h-fit">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-700" /> All Notifications
          </h2>
          <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
            Mark all as read
          </button>
        </div>
        <ul className="divide-y">
          {notifications.map((n) => (
            <li key={n.id} className={`py-3.5 px-2 rounded-lg ${n.read ? '' : 'bg-emerald-50/60'}`}>
              <p className="text-sm font-semibold text-gray-900">{n.title}</p>
              <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
              <p className="text-[11px] text-gray-400 mt-1">{n.time}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
