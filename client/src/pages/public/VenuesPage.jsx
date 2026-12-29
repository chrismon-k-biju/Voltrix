import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { Search, MapPin, IndianRupee } from 'lucide-react';

const SPORT_FILTERS = ['All', 'Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball'];

function getGameIcons(type = '') {
  const lower = type.toLowerCase();
  const icons = [];
  if (lower.includes('football')) icons.push({ src: '/images/famicons_football.png', label: 'Football' });
  if (lower.includes('cricket')) icons.push({ src: '/images/mdi_cricket.png', label: 'Cricket' });
  if (lower.includes('badminton')) icons.push({ src: '/images/mdi_badminton.png', label: 'Badminton' });
  if (lower.includes('tennis')) icons.push({ src: '/images/mdi_tennis.png', label: 'Tennis' });
  if (lower.includes('basketball')) icons.push({ src: '/images/iconoir_basketball.png', label: 'Basketball' });
  return icons;
}

export default function VenuesPage() {
  const { turfs } = useData();
  const [gameQuery, setGameQuery] = useState('');
  const [venueQuery, setVenueQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('All');

  const activeTurfs = useMemo(
    () => turfs.filter((t) => t.status !== 'Inactive'),
    [turfs]
  );

  const filteredTurfs = useMemo(() => {
    const gq = gameQuery.toLowerCase().trim();
    const vq = venueQuery.toLowerCase().trim();
    return activeTurfs.filter((turf) => {
      const typeStr = (turf.type || '').toLowerCase();
      const nameStr = (turf.name || '').toLowerCase();
      const locStr = (turf.location || '').toLowerCase();

      const sportChipMatch = selectedSport === 'All' || typeStr.includes(selectedSport.toLowerCase());
      const gameMatch = !gq || typeStr.includes(gq);
      const venueMatch = !vq || nameStr.includes(vq) || locStr.includes(vq);
      return sportChipMatch && gameMatch && venueMatch;
    });
  }, [activeTurfs, gameQuery, venueQuery, selectedSport]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Discover and Book Nearby Venues
          </h1>
          <p className="text-gray-500 mt-2">
            Search by sport, venue name, or city across Kerala
          </p>
        </div>

        {/* Search Bars */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by games (e.g., football, cricket)"
              value={gameQuery}
              onChange={(e) => setGameQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="relative">
            <MapPin className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by venue or location (e.g., Ernakulam, Alappuzha)"
              value={venueQuery}
              onChange={(e) => setVenueQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        {/* Sport filter pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {SPORT_FILTERS.map((sport) => (
            <button
              key={sport}
              onClick={() => setSelectedSport(sport)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                selectedSport === sport
                  ? 'bg-[#0b3929] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>

        {/* Turf Grid */}
        {filteredTurfs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <p className="text-gray-500 text-lg">No turfs found matching your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredTurfs.map((turf) => {
              const photo = turf.photos?.[0] || '/images/turf-life.jpeg';
              const icons = getGameIcons(turf.type);
              const rate = turf.standardRate || turf.basePrice || 1000;

              return (
                <div
                  key={turf._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition flex flex-col"
                >
                  <div className="relative h-52 bg-gray-200">
                    <img
                      src={photo}
                      alt={turf.name}
                      onError={(e) => { e.currentTarget.src = '/images/turf-life.jpeg'; }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-semibold flex items-center gap-0.5">
                      <IndianRupee className="w-3.5 h-3.5" />
                      {rate}/hr
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{turf.name}</h2>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4 text-emerald-600" /> {turf.location || 'Kerala'}
                      </p>
                      <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                        {turf.description || 'Quality sports arena with modern amenities.'}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        {icons.map((ic, idx) => (
                          <span
                            key={idx}
                            title={ic.label}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium"
                          >
                            <img src={ic.src} alt={ic.label} className="w-4 h-4 object-contain" />
                            {ic.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      to={`/venues/${turf._id}`}
                      className="mt-5 block w-full text-center py-2.5 rounded-xl bg-[#0b3929] text-white font-semibold hover:bg-[#105529] transition"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
