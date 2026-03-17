import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const token = () => localStorage.getItem('token');

const POPULAR = [
  { label: 'Diabetes', type: 'disease', icon: '🩺' },
  { label: 'Paracetamol', type: 'medicine', icon: '💊' },
  { label: 'Blood Test', type: 'lab', icon: '🧪' },
  { label: 'Cardiologist', type: 'doctor', icon: '👨⚕️' },
  { label: 'Hypertension', type: 'disease', icon: '🩺' },
  { label: 'Vitamin D', type: 'medicine', icon: '💊' },
  { label: 'CBC Test', type: 'lab', icon: '🧪' },
  { label: 'Dermatologist', type: 'doctor', icon: '👨⚕️' },
];

const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const timer = useRef();

  const search = async (q) => {
    if (q.length < 2) { setResults(null); return; }
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/search?q=${q}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      setResults(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  const handleChange = (val) => {
    setQuery(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(val), 400);
  };

  const handlePopular = (item) => {
    setQuery(item.label);
    search(item.label);
  };

  const totalResults = results
    ? (results.doctors?.length || 0) + (results.medicines?.length || 0) + (results.labTests?.length || 0) + (results.diseases?.length || 0)
    : 0;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-3xl md:text-4xl font-bold gradient-text">Global Health Search</h1>
          <p className="text-gray-500 mt-2">Search doctors, medicines, lab tests, and diseases</p>
        </div>

        {/* Search Bar */}
        <div className="modern-card p-4 mb-6 animate-fadeIn">
          <div className="relative">
            <input
              value={query}
              onChange={e => handleChange(e.target.value)}
              placeholder="Search anything health-related..."
              className="w-full px-5 py-4 pr-14 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-400 text-lg bg-white"
              autoFocus
            />
            <span className="absolute right-5 top-4 text-2xl">{loading ? '⏳' : '🔍'}</span>
          </div>
        </div>

        {/* Popular Searches */}
        {!results && (
          <div className="modern-card p-6 mb-6 animate-fadeIn">
            <h2 className="font-bold text-gray-700 mb-3">🔥 Popular Searches</h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map(p => (
                <button key={p.label} onClick={() => handlePopular(p)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl text-sm font-semibold text-gray-700 hover:from-blue-100 hover:to-cyan-100 transition-all hover:scale-105">
                  {p.icon} {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="space-y-6 animate-fadeIn">
            <p className="text-gray-500 text-sm font-semibold">
              {totalResults > 0 ? `Found ${totalResults} results for "${query}"` : `No results found for "${query}"`}
            </p>

            {/* Doctors */}
            {results.doctors?.length > 0 && (
              <div className="modern-card p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  👨⚕️ Doctors <span className="text-sm font-normal text-gray-400">({results.doctors.length})</span>
                </h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {results.doctors.map(d => (
                    <button key={d._id} onClick={() => navigate('/doctors')}
                      className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100 hover:bg-blue-100 transition-all text-left">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {d.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{d.name}</p>
                        <p className="text-sm text-gray-500">{d.specialty} {d.fee && `• ₹${d.fee}`}</p>
                        <span className={`text-xs font-bold ${d.available ? 'text-green-600' : 'text-red-500'}`}>
                          {d.available ? '🟢 Available' : '🔴 Unavailable'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                <button onClick={() => navigate('/doctors')} className="mt-3 text-blue-600 text-sm font-semibold hover:underline">
                  View all doctors →
                </button>
              </div>
            )}

            {/* Medicines */}
            {results.medicines?.length > 0 && (
              <div className="modern-card p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  💊 Medicines <span className="text-sm font-normal text-gray-400">({results.medicines.length})</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {results.medicines.map((m, i) => (
                    <button key={i} onClick={() => navigate('/pharmacy')}
                      className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-xl text-sm font-semibold text-green-700 hover:bg-green-100 transition-all">
                      💊 {m.name}
                    </button>
                  ))}
                </div>
                <button onClick={() => navigate('/pharmacy')} className="mt-3 text-green-600 text-sm font-semibold hover:underline block">
                  Order from Pharmacy →
                </button>
              </div>
            )}

            {/* Lab Tests */}
            {results.labTests?.length > 0 && (
              <div className="modern-card p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  🧪 Lab Tests <span className="text-sm font-normal text-gray-400">({results.labTests.length})</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {results.labTests.map((l, i) => (
                    <button key={i} onClick={() => navigate('/lab-tests')}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-200 rounded-xl text-sm font-semibold text-purple-700 hover:bg-purple-100 transition-all">
                      🧪 {l.name}
                    </button>
                  ))}
                </div>
                <button onClick={() => navigate('/lab-tests')} className="mt-3 text-purple-600 text-sm font-semibold hover:underline block">
                  Book a lab test →
                </button>
              </div>
            )}

            {/* Diseases */}
            {results.diseases?.length > 0 && (
              <div className="modern-card p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  🏥 Diseases <span className="text-sm font-normal text-gray-400">({results.diseases.length})</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {results.diseases.map((d, i) => (
                    <button key={i} onClick={() => navigate('/symptom-checker')}
                      className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-all">
                      🏥 {d.name}
                    </button>
                  ))}
                </div>
                <button onClick={() => navigate('/symptom-checker')} className="mt-3 text-red-600 text-sm font-semibold hover:underline block">
                  Check symptoms →
                </button>
              </div>
            )}

            {totalResults === 0 && (
              <div className="modern-card p-12 text-center text-gray-400">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-xl font-semibold">No results found</p>
                <p className="text-sm mt-2">Try different keywords or browse our categories</p>
                <div className="flex justify-center gap-3 mt-4 flex-wrap">
                  {[{ to: '/doctors', label: '👨⚕️ Doctors' }, { to: '/pharmacy', label: '💊 Pharmacy' }, { to: '/lab-tests', label: '🧪 Lab Tests' }].map(l => (
                    <button key={l.to} onClick={() => navigate(l.to)}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl font-semibold text-sm hover:bg-blue-100 transition-all">
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearch;
