import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111827] text-gray-300 py-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <img src="/images/voltrix-logo-photoroom.png" alt="VolTrix" className="h-9 w-auto" />
              <span className="text-xl font-bold text-white">VolTrix</span>
            </div>
            <p className="text-sm text-gray-400 max-w-md">
              Discover, compare, and book top-rated sports turfs across 10+ districts in Kerala.
              Built for players, turf owners, and community leagues.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/venues" className="hover:text-emerald-400 transition">Book a Turf</Link></li>
              <li><Link to="/list-turf" className="hover:text-emerald-400 transition">List Your Turf</Link></li>
              <li><Link to="/about" className="hover:text-emerald-400 transition">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Portals</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-emerald-400 transition">Sign In</Link></li>
              <li><Link to="/owner" className="hover:text-emerald-400 transition">Turf Owner Portal</Link></li>
              <li><Link to="/admin" className="hover:text-emerald-400 transition">Admin Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Contact</h4>
            <p className="text-xs text-gray-400 mb-2">Have questions or want to partner with us?</p>
            <a
              href="mailto:voltix232@gmail.com?subject=VolTrix%20Inquiry"
              className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition break-all"
            >
              <Mail className="w-4 h-4 shrink-0" />
              voltix232@gmail.com
            </a>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} VolTrix Pvt. Ltd. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Kerala’s Premier Turf Management & Booking Solution</p>
        </div>
      </div>
    </footer>
  );
}
