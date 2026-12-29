import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';

export default function Navbar({ transparent = false }) {
  const { user, setShowLogoutModal } = useAuth();
  const location = useLocation();
  const [open, setOpen] = React.useState(false);

  const navClass = transparent
    ? 'fixed top-0 left-0 right-0 z-40 bg-black/75 backdrop-blur-md text-white border-b border-white/10'
    : 'sticky top-0 z-40 bg-[#0b3929] text-white shadow-md';

  const linkClass = (path) =>
    `text-sm font-medium transition-colors hover:text-[#d9f99d] ${
      location.pathname === path ? 'text-[#d9f99d]' : 'text-white/90'
    }`;

  return (
    <header className={navClass}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/images/voltrix-logo-photoroom.png"
            alt="VolTrix Logo"
            className="h-10 w-auto object-contain"
          />
          <span className="text-2xl font-bold tracking-tight text-white">VolTrix</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <Link to="/venues" className={linkClass('/venues')}>Book a Turf</Link>
          <Link to="/about" className={linkClass('/about')}>About</Link>
          <Link to="/list-turf" className={linkClass('/list-turf')}>List a Turf</Link>

          {user?.role === 'admin' && (
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200">
              <LayoutDashboard className="w-4 h-4" /> Admin Portal
            </Link>
          )}
          {user?.role === 'owner' && (
            <Link to="/owner" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200">
              <LayoutDashboard className="w-4 h-4" /> Owner Portal
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-4 pl-2 border-l border-white/20">
              <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-[#d9f99d]">
                <User className="w-4 h-4" /> {user.name}
              </Link>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-[#e3eed4] text-[#0b3929] font-semibold text-sm hover:bg-white transition"
            >
              Login / Sign Up
            </Link>
          )}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-white hover:bg-white/10"
          aria-label="Toggle navigation"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#0b3929] border-t border-white/10 px-6 py-4 space-y-3">
          <Link to="/venues" onClick={() => setOpen(false)} className="block text-sm font-medium text-white">Book a Turf</Link>
          <Link to="/about" onClick={() => setOpen(false)} className="block text-sm font-medium text-white">About</Link>
          <Link to="/list-turf" onClick={() => setOpen(false)} className="block text-sm font-medium text-white">List a Turf</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" onClick={() => setOpen(false)} className="block text-sm font-semibold text-emerald-300">Admin Portal</Link>
          )}
          {user?.role === 'owner' && (
            <Link to="/owner" onClick={() => setOpen(false)} className="block text-sm font-semibold text-emerald-300">Owner Portal</Link>
          )}
          {user ? (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="block text-sm font-medium text-white">My Account ({user.name})</Link>
              <button
                onClick={() => { setOpen(false); setShowLogoutModal(true); }}
                className="block text-sm font-medium text-red-300"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)} className="block text-sm font-semibold text-[#d9f99d]">Login / Sign Up</Link>
          )}
        </div>
      )}
    </header>
  );
}
