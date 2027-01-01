import React, { useState, useEffect, useMemo } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  LayoutDashboard,
  CalendarDays,
  Trophy,
  Wallet,
  Star,
  Settings,
  LogOut,
  Menu,
  X,
  Home
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/owner', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/owner/calendar', label: 'Booking Calendar', icon: CalendarDays },
  { to: '/owner/turfs', label: 'Turf Management', icon: Trophy },
  { to: '/owner/revenue', label: 'Revenue & Payouts', icon: Wallet },
  { to: '/owner/reviews', label: 'Customer Reviews', icon: Star },
  { to: '/owner/settings', label: 'Settings', icon: Settings }
];

export default function OwnerLayout() {
  const { user, setShowLogoutModal } = useAuth();
  const { turfs } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleTurfs = useMemo(() => {
    if (user?.role === 'admin') return turfs;
    const emailLower = user?.email?.toLowerCase();
    return turfs.filter(
      (t) =>
        (t.ownerId && t.ownerId === user?._id) ||
        (t.ownerEmail && emailLower && t.ownerEmail.toLowerCase() === emailLower)
    );
  }, [turfs, user]);

  const [selectedTurfId, setSelectedTurfId] = useState(visibleTurfs[0]?._id || '');

  useEffect(() => {
    if (!visibleTurfs.some((t) => t._id === selectedTurfId)) {
      setSelectedTurfId(visibleTurfs[0]?._id || '');
    }
  }, [visibleTurfs, selectedTurfId]);

  const activeTurf = visibleTurfs.find((t) => t._id === selectedTurfId) || visibleTurfs[0] || null;

  return (
    <div className="flex min-h-screen bg-[#f4f7f6] text-gray-800">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-[#1f2937] text-white transform transition-transform md:translate-x-0 md:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-700">
          <Link to="/" className="flex items-center gap-2">
            <img src="/images/voltrix-logo-photoroom.png" alt="VolTrix" className="h-8 w-auto" />
            <span className="text-lg font-bold">My Turf Portal</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
          <Link
            to="/"
            className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            <Home className="w-5 h-5" /> Back to Site
          </Link>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium text-red-400 hover:bg-gray-800 cursor-pointer"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white shadow-xs px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">
              {activeTurf ? activeTurf.name : 'Turf Owner Portal'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <label className="hidden sm:inline text-xs font-semibold text-gray-500 uppercase">Active Turf:</label>
            <select
              value={activeTurf?._id || ''}
              onChange={(e) => setSelectedTurfId(e.target.value)}
              className="border border-gray-300 rounded-lg px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium bg-white max-w-[160px] sm:max-w-xs truncate focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {visibleTurfs.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="p-6 md:p-8 flex-1">
          {visibleTurfs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-xs border max-w-lg mx-auto mt-8 space-y-3">
              <h2 className="text-xl font-bold text-gray-900">No Turfs Assigned Yet</h2>
              <p className="text-sm text-gray-500">
                You don’t have any turf listed under your account yet. List your venue or contact Admin to assign your turf.
              </p>
              <Link
                to="/list-turf"
                className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >
                List Your Turf
              </Link>
            </div>
          ) : (
            <Outlet context={{ activeTurf, ownedTurfs: visibleTurfs }} />
          )}
        </main>
      </div>
    </div>
  );
}
