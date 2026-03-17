import React, { useState, useEffect } from 'react';

const HOSPITALS = [
  { name: 'AIIMS New Delhi', city: 'New Delhi', phone: '011-26588500', type: 'Government', beds: 2478, emergency: true },
  { name: 'Apollo Hospitals', city: 'Chennai', phone: '044-28296000', type: 'Private', beds: 700, emergency: true },
  { name: 'Fortis Healthcare', city: 'Gurugram', phone: '0124-4921021', type: 'Private', beds: 400, emergency: true },
  { name: 'Medanta Hospital', city: 'Gurugram', phone: '0124-4141414', type: 'Private', beds: 1250, emergency: true },
  { name: 'Tata Memorial Hospital', city: 'Mumbai', phone: '022-24177000', type: 'Government', beds: 629, emergency: true },
  { name: 'Christian Medical College', city: 'Vellore', phone: '0416-2281000', type: 'Private', beds: 2700, emergency: true },
  { name: 'NIMHANS', city: 'Bengaluru', phone: '080-46110007', type: 'Government', beds: 750, emergency: false },
  { name: 'PGI Chandigarh', city: 'Chandigarh', phone: '0172-2756565', type: 'Government', beds: 1744, emergency: true },
  { name: 'Max Super Speciality', city: 'New Delhi', phone: '011-26515050', type: 'Private', beds: 500, emergency: true },
  { name: 'Kokilaben Hospital', city: 'Mumbai', phone: '022-30999999', type: 'Private', beds: 750, emergency: true },
  { name: 'Narayana Health', city: 'Bengaluru', phone: '1800-309-6800', type: 'Private', beds: 3000, emergency: true },
  { name: 'Ruby Hall Clinic', city: 'Pune', phone: '020-66455100', type: 'Private', beds: 450, emergency: true },
];

const EMERGENCY_NUMBERS = [
  { name: 'Ambulance', number: '102', icon: '🚑', color: 'red' },
  { name: 'Emergency', number: '108', icon: '🏥', color: 'orange' },
  { name: 'Police', number: '100', icon: '👮', color: 'blue' },
  { name: 'Fire', number: '101', icon: '🚒', color: 'red' },
  { name: 'Disaster Mgmt', number: '1078', icon: '⚠️', color: 'yellow' },
  { name: 'Health Helpline', number: '104', icon: '💊', color: 'green' },
];

const NearbyHospitals = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [userCity, setUserCity] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapQuery, setMapQuery] = useState('hospitals near me');

  useEffect(() => {
    // Try to get user's city from geolocation
    if (navigator.geolocation) {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();
            const city = data.address?.city || data.address?.town || data.address?.state || '';
            setUserCity(city);
            setMapQuery(`hospitals near ${city || 'me'}`);
          } catch {}
          finally { setLocationLoading(false); }
        },
        () => setLocationLoading(false)
      );
    }
  }, []);

  const filtered = HOSPITALS.filter(h => {
    const matchSearch = h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.city.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || h.type.toLowerCase() === filter;
    return matchSearch && matchFilter;
  });

  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=68.0,8.0,97.0,37.0&layer=mapnik&marker=20.5937,78.9629`;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="modern-card p-6 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-3xl shadow-xl">🏥</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Nearby Hospitals</h1>
              <p className="text-gray-500">
                {locationLoading ? '📍 Detecting your location...' : userCity ? `📍 Near ${userCity}` : '📍 Hospitals across India'}
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Numbers */}
        <div className="modern-card p-5 mb-6 border-l-4 border-red-500 animate-fadeIn">
          <h2 className="font-bold text-red-600 mb-3 text-lg">🆘 Emergency Numbers — Call Immediately</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {EMERGENCY_NUMBERS.map(e => (
              <a key={e.name} href={`tel:${e.number}`}
                className={`flex flex-col items-center p-3 bg-${e.color}-50 border-2 border-${e.color}-200 rounded-xl hover:scale-105 transition-all text-center`}>
                <span className="text-2xl mb-1">{e.icon}</span>
                <span className="font-bold text-gray-800 text-sm">{e.name}</span>
                <span className={`text-${e.color}-600 font-bold text-lg`}>{e.number}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Map */}
        <div className="modern-card p-4 mb-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800 text-lg">🗺️ Hospital Map</h2>
            <a
              href={`https://www.google.com/maps/search/hospitals+near+${encodeURIComponent(userCity || 'me')}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold text-sm hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg">
              🗺️ Open in Google Maps
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden border-2 border-gray-100 shadow-inner">
            <iframe
              title="Hospitals Map"
              src={mapSrc}
              width="100%"
              height="350"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">
            Map shows India overview. Click "Open in Google Maps" for hospitals near your exact location.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Search hospital or city..."
            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-red-400 bg-white"
          />
          <div className="flex gap-2">
            {['all', 'government', 'private'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm capitalize transition-all ${filter === f ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-red-50 border border-gray-200'}`}>
                {f === 'all' ? '🏥 All' : f === 'government' ? '🏛️ Govt' : '🏢 Private'}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { icon: '🏥', label: 'Total Listed', value: filtered.length, color: 'red' },
            { icon: '🏛️', label: 'Government', value: filtered.filter(h => h.type === 'Government').length, color: 'blue' },
            { icon: '🚨', label: 'With Emergency', value: filtered.filter(h => h.emergency).length, color: 'orange' },
          ].map(s => (
            <div key={s.label} className={`modern-card p-4 text-center border-t-4 border-${s.color}-500`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Hospital Cards */}
        <div className="grid md:grid-cols-2 gap-4 animate-fadeIn">
          {filtered.map((h, i) => (
            <div key={i} className="modern-card p-5 hover:shadow-xl transition-all">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg flex-shrink-0 ${h.type === 'Government' ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : 'bg-gradient-to-br from-purple-500 to-violet-500'}`}>
                  🏥
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-gray-800">{h.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${h.type === 'Government' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {h.type}
                    </span>
                    {h.emergency && <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold">🚨 24/7 Emergency</span>}
                  </div>
                  <p className="text-gray-500 text-sm">📍 {h.city}</p>
                  <p className="text-gray-500 text-sm">🛏️ {h.beds} beds</p>
                  <div className="flex gap-2 mt-2">
                    <a href={`tel:${h.phone}`}
                      className="flex items-center gap-1 px-3 py-1 bg-green-50 border border-green-200 rounded-lg text-xs font-bold text-green-700 hover:bg-green-100 transition-all">
                      📞 {h.phone}
                    </a>
                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(h.name + ' ' + h.city)}`}
                      target="_blank" rel="noreferrer"
                      className="flex items-center gap-1 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold text-blue-700 hover:bg-blue-100 transition-all">
                      🗺️ Directions
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">🏥</div>
            <p className="text-xl font-semibold">No hospitals found</p>
            <p className="text-sm mt-2">Try a different search or filter</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NearbyHospitals;
