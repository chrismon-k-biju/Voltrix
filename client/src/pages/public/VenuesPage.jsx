import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Search, MapPin, IndianRupee, Heart, Sparkles, SlidersHorizontal } from 'lucide-react';

const AMENITY_FILTERS = ['Floodlights', 'Parking', 'Washrooms', 'Drinking Water'];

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
  const { turfs, favorites, toggleFavorite, adminSettings } = useData();
  const { user } = useAuth();

  const [gameQuery, setGameQuery] = useState('');
  const [venueQuery, setVenueQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('All');
  const [surfaceFilter, setSurfaceFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(2500);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const userFavs = user ? favorites[user._id] || [] : [];
  const sportFilters = ['All', ...(adminSettings?.sportCategories || ['Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball'])];

  const activeTurfs = useMemo(
    () =>
      turfs.filter(
        (t) => t.status !== 'Inactive' && t.approvalStatus !== 'Pending' && t.approvalStatus !== 'Rejected'
      ),
    [turfs]
  );

  const featuredTurfs = useMemo(() => activeTurfs.filter((t) => t.featured), [activeTurfs]);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const filteredTurfs = useMemo(() => {
    const gq = gameQuery.toLowerCase().trim();
    const vq = venueQuery.toLowerCase().trim();
    return activeTurfs.filter((turf) => {
      const typeStr = (turf.type || '').toLowerCase();
      const nameStr = (turf.name || '').toLowerCase();
      const locStr = (turf.location || '').toLowerCase();
      const rate = Number(turf.standardRate || turf.basePrice || 1000);
      const turfAmenities = (turf.amenities || []).map((a) => a.toLowerCase());

      const sportChipMatch = selectedSport === 'All' || typeStr.includes(selectedSport.toLowerCase());
      const gameMatch = !gq || typeStr.includes(gq);
      const venueMatch = !vq || nameStr.includes(vq) || locStr.includes(vq);
      const surfaceMatch = surfaceFilter === 'All' || (turf.surfaceType || 'Artificial') === surfaceFilter;
      const priceMatch = rate <= maxPrice;
      const amenitiesMatch = selectedAmenities.every((am) => turfAmenities.includes(am.toLowerCase()));
      const favMatch = !onlyFavorites || userFavs.includes(turf._id);

      return sportChipMatch && gameMatch && venueMatch && surfaceMatch && priceMatch && amenitiesMatch && favMatch;
    });
  }, [activeTurfs, gameQuery, venueQuery, selectedSport, surfaceFilter, maxPrice, selectedAmenities, onlyFavorites, userFavs]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Discover and Book Nearby Venues
          </h1>
          <p className="text-gray-500 mt-2">
            Filter by sport, area, price, turf surface, and amenities across Kerala
          </p>
        </div>

        {/* Featured Venues Banner */}
        {featuredTurfs.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-[#0b3929] to-emerald-800 rounded-2xl p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-amber-300 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">Featured Venues</p>
                <p className="text-sm sm:text-base font-semibold">
                  Top-rated arenas: {featuredTurfs.map((t) => t.name).join(' • ')}
                </p>
              </div>
            </div>
            <Link
              to={`/venues/${featuredTurfs[0]._id}`}
              className="px-4 py-2 rounded-xl bg-[#e3eed4] text-[#0b3929] text-xs sm:text-sm font-bold hover:bg-white transition"
            >
              Book Featured
            </Link>
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by sport (e.g., 5s football, cricket, badminton)"
                value={gameQuery}
                onChange={(e) => setGameQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div className="relative">
              <MapPin className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by venue or area (e.g., Ernakulam, Alappuzha)"
                value={venueQuery}
                onChange={(e) => setVenueQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100 items-center">
            <div>
              <label className="text-xs font-semibold text-gray-500 flex items-center justify-between mb-1">
                <span className="flex items-center gap-1"><SlidersHorizontal className="w-3.5 h-3.5" /> Max Price</span>
                <span className="text-emerald-700 font-bold">₹{maxPrice}/hr</span>
              </label>
              <input
                type="range"
                min="500"
                max="2500"
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Turf Surface</label>
              <select
                value={surfaceFilter}
                onChange={(e) => setSurfaceFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
              >
                <option value="All">All Surfaces</option>
                <option value="Artificial">Artificial Turf</option>
                <option value="Natural">Natural Grass</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {user && (
                <button
                  type="button"
                  onClick={() => setOnlyFavorites(!onlyFavorites)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    onlyFavorites
                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-600 text-rose-600' : ''}`} />
                  Favorites ({userFavs.length})
                </button>
              )}
            </div>
          </div>

          {/* Amenities filter */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-gray-500 mr-1">Amenities:</span>
            {AMENITY_FILTERS.map((am) => {
              const active = selectedAmenities.includes(am);
              return (
                <button
                  key={am}
                  type="button"
                  onClick={() => toggleAmenity(am)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {am}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sport filter pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {sportFilters.map((sport) => (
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
            <p className="text-gray-500 text-lg">No turfs found matching your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredTurfs.map((turf) => {
              const photo = turf.photos?.[0] || '/images/turf-life.jpeg';
              const icons = getGameIcons(turf.type);
              const rate = turf.standardRate || turf.basePrice || 1000;
              const isFav = userFavs.includes(turf._id);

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
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-gray-800 text-[11px] font-bold">
                      {turf.surfaceType || 'Artificial'}
                    </span>
                    {user && (
                      <button
                        type="button"
                        onClick={() => toggleFavorite(user._id, turf._id)}
                        aria-label="Toggle favorite"
                        className="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-gray-600'}`} />
                      </button>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{turf.name}</h2>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0" /> {turf.location || 'Kerala'}
                      </p>
                      <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                        {turf.description || 'Quality sports arena with modern amenities.'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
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
