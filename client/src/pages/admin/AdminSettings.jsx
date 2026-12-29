import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Bell, CheckCircle2 } from 'lucide-react';

export default function AdminSettings() {
  const { notifications, markAllNotificationsRead } = useData();
  const [settings, setSettings] = useState({
    platformName: 'VolTrix Turf Booking',
    commissionRate: 10,
    supportEmail: 'support@voltrix.com',
    autoApproveTurfs: true
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Platform Settings */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-xs border space-y-4 h-fit">
        <h2 className="text-xl font-bold text-gray-900">Platform Settings</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Platform Name</label>
          <input
            type="text"
            value={settings.platformName}
            onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Default Commission (%)</label>
          <input
            type="number"
            min="0"
            max="50"
            value={settings.commissionRate}
            onChange={(e) => setSettings({ ...settings, commissionRate: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Support Email</label>
          <input
            type="email"
            value={settings.supportEmail}
            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={settings.autoApproveTurfs}
            onChange={(e) => setSettings({ ...settings, autoApproveTurfs: e.target.checked })}
          />
          Auto-approve new turf listings
        </label>

        {saved && (
          <p className="text-sm text-emerald-700 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Settings saved successfully.
          </p>
        )}

        <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">
          Save Settings
        </button>
      </form>

      {/* Notifications Center */}
      <div className="bg-white p-6 rounded-xl shadow-xs border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-700" /> All Notifications
          </h2>
          <button
            onClick={markAllNotificationsRead}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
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
