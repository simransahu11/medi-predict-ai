import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import NotificationBell from './NotificationBell';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { darkMode, toggleDark } = useContext(ThemeContext);
  const { lang, changeLang, t, LANGUAGES } = useContext(LanguageContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef();
  const langRef = useRef();
  const searchTimer = useRef();

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (val) => {
    setSearchQ(val);
    clearTimeout(searchTimer.current);
    if (val.length < 2) { setSearchResults(null); return; }
    searchTimer.current = setTimeout(async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/search?q=${val}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSearchResults(res.data);
        setSearchOpen(true);
      } catch {}
    }, 350);
  };

  const handleLogout = () => { logout(); navigate('/'); setMobileMenuOpen(false); };
  const close = () => setMobileMenuOpen(false);

  const navLink = (to, label, onClick) => (
    <Link to={to} onClick={onClick}
      className={onClick ? "block py-2 px-4 hover:bg-white/10 rounded-lg transition-all font-medium" : "hover:text-cyan-200 transition-all hover:scale-110 font-medium text-sm"}>
      {label}
    </Link>
  );

  const patientLinks = (isMobile) => (
    <>
      {navLink('/dashboard', `📊 ${t('dashboard')}`, isMobile ? close : null)}
      {navLink('/health-dashboard', `💪 ${t('health')}`, isMobile ? close : null)}
      {navLink('/symptom-checker', `🔍 ${t('symptoms')}`, isMobile ? close : null)}
      {navLink('/doctors', `👨‍⚕️ ${t('doctors')}`, isMobile ? close : null)}
      {navLink('/pharmacy', `💊 ${t('pharmacy')}`, isMobile ? close : null)}
      {navLink('/lab-tests', `🔬 ${t('lab')}`, isMobile ? close : null)}
      {navLink('/timeline', `📅 ${t('timeline')}`, isMobile ? close : null)}
      {navLink('/health-records', `📁 ${t('healthRecords')}`, isMobile ? close : null)}
      {navLink('/chat', `💬 ${t('chat')}`, isMobile ? close : null)}
      {navLink('/health-blog', `📚 ${t('blog')}`, isMobile ? close : null)}
    </>
  );

  const roleBadge = () => {
    if (!user) return null;
    const badges = { doctor: '👨‍⚕️ Doctor', lab: '🔬 Lab', pharmacy: '💊 Pharmacy', user: '🧑‍⚕️ Patient' };
    return <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full font-semibold">{badges[user.role] || '🧑‍⚕️ Patient'}</span>;
  };

  const currentLang = LANGUAGES.find(l => l.code === lang);

  return (
    <nav className={`gradient-bg text-white shadow-2xl sticky top-0 z-50 backdrop-blur-sm ${darkMode ? 'dark' : ''}`}>
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center gap-3">
          {/* Logo */}
          <Link to="/" className="text-xl md:text-2xl font-bold flex items-center gap-2 flex-shrink-0">
            <span className="animate-pulse text-2xl">🏥</span>
            <span className="bg-white bg-clip-text text-transparent hidden sm:block">MediPredict AI</span>
          </Link>

          {/* Search Bar — desktop */}
          {user && (
            <div className="hidden lg:block flex-1 max-w-sm relative" ref={searchRef}>
              <input
                value={searchQ}
                onChange={e => handleSearch(e.target.value)}
                placeholder={t('search')}
                className="w-full px-4 py-2 rounded-xl bg-white/20 text-white placeholder-white/70 text-sm focus:outline-none focus:bg-white/30 border border-white/30"
              />
              <span className="absolute right-3 top-2.5 text-white/70">🔍</span>
              {searchOpen && searchResults && (
                <div className="absolute top-full mt-1 w-full bg-white rounded-xl shadow-2xl z-50 overflow-hidden text-gray-800 max-h-80 overflow-y-auto">
                  {searchResults.doctors?.length > 0 && (
                    <div className="p-2">
                      <p className="text-xs font-bold text-gray-400 px-2 mb-1">👨‍⚕️ DOCTORS</p>
                      {searchResults.doctors.map(d => (
                        <button key={d._id} onClick={() => { navigate('/doctors'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg text-sm">
                          <span className="font-semibold">{d.name}</span> <span className="text-gray-400">• {d.specialty}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.medicines?.length > 0 && (
                    <div className="p-2 border-t">
                      <p className="text-xs font-bold text-gray-400 px-2 mb-1">💊 MEDICINES</p>
                      {searchResults.medicines.map((m, i) => (
                        <button key={i} onClick={() => { navigate('/pharmacy'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full text-left px-3 py-2 hover:bg-green-50 rounded-lg text-sm">{m.name}</button>
                      ))}
                    </div>
                  )}
                  {searchResults.labTests?.length > 0 && (
                    <div className="p-2 border-t">
                      <p className="text-xs font-bold text-gray-400 px-2 mb-1">🧪 LAB TESTS</p>
                      {searchResults.labTests.map((l, i) => (
                        <button key={i} onClick={() => { navigate('/lab-tests'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full text-left px-3 py-2 hover:bg-purple-50 rounded-lg text-sm">{l.name}</button>
                      ))}
                    </div>
                  )}
                  {searchResults.diseases?.length > 0 && (
                    <div className="p-2 border-t">
                      <p className="text-xs font-bold text-gray-400 px-2 mb-1">🏥 DISEASES</p>
                      {searchResults.diseases.map((d, i) => (
                        <button key={i} onClick={() => { navigate('/symptom-checker'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full text-left px-3 py-2 hover:bg-red-50 rounded-lg text-sm">{d.name}</button>
                      ))}
                    </div>
                  )}
                  {!searchResults.doctors?.length && !searchResults.medicines?.length && !searchResults.labTests?.length && !searchResults.diseases?.length && (
                    <div className="p-4 text-center text-gray-400 text-sm">No results found</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden text-white text-3xl focus:outline-none">
            {mobileMenuOpen ? '✕' : '☰'}
          </button>

          {/* Desktop right side */}
          <div className="hidden lg:flex gap-3 items-center">
            {user ? (
              <>
                {user.role === 'doctor' && (
                  <>{navLink('/doctor-dashboard', '📊 Dashboard')}{navLink('/chat', '💬 Chat')}{navLink('/health-blog', '📚 Blog')}</>
                )}
                {user.role === 'lab' && (
                  <>{navLink('/lab-dashboard', '🔬 Lab Dashboard')}{navLink('/health-blog', '📚 Blog')}</>
                )}
                {user.role === 'pharmacy' && (
                  <>{navLink('/pharmacy-dashboard', '💊 Dashboard')}{navLink('/inventory', '📦 Inventory')}{navLink('/health-blog', '📚 Blog')}</>
                )}
                {user.role === 'user' && patientLinks(false)}

                {/* Language Switcher */}
                <div className="relative" ref={langRef}>
                  <button onClick={() => setLangOpen(!langOpen)}
                    className="flex items-center gap-1 px-2 py-1 bg-white/20 rounded-lg hover:bg-white/30 text-sm font-semibold">
                    {currentLang?.flag} <span className="hidden xl:block">{currentLang?.label}</span> ▾
                  </button>
                  {langOpen && (
                    <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-2xl z-50 overflow-hidden max-h-64 overflow-y-auto">
                      {LANGUAGES.map(l => (
                        <button key={l.code} onClick={() => { changeLang(l.code); setLangOpen(false); }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-blue-50 flex items-center gap-2 ${lang === l.code ? 'bg-blue-50 font-bold text-blue-600' : 'text-gray-700'}`}>
                          {l.flag} {l.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dark Mode */}
                <button onClick={toggleDark}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all text-lg"
                  title={t('darkMode')}>
                  {darkMode ? '☀️' : '🌙'}
                </button>

                <div className="flex flex-col items-end">
                  <Link to="/profile" className="text-cyan-100 font-medium hover:text-white text-sm">{user.name}</Link>
                  {roleBadge()}
                </div>
                <NotificationBell />
                <button onClick={handleLogout}
                  className="bg-gradient-to-r from-red-500 to-red-600 px-3 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-semibold shadow-lg text-sm">
                  🚪 {t('logout')}
                </button>
              </>
            ) : (
              <>
                {navLink('/health-blog', `📚 ${t('blog')}`)}
                {navLink('/login', `🔐 ${t('login')}`)}
                <Link to="/register" className="bg-white text-green-600 px-4 py-2 rounded-xl hover:bg-cyan-50 transition-all font-semibold shadow-lg text-sm">
                  ✨ {t('register')}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 space-y-1 animate-fadeIn">
            {/* Mobile Search */}
            {user && (
              <div className="px-2 mb-3">
                <input
                  value={searchQ}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder={t('search')}
                  className="w-full px-4 py-2 rounded-xl bg-white/20 text-white placeholder-white/70 text-sm focus:outline-none border border-white/30"
                />
              </div>
            )}
            {user ? (
              <>
                {user.role === 'doctor' && (
                  <>{navLink('/doctor-dashboard', '📊 Dashboard', close)}{navLink('/chat', '💬 Chat', close)}{navLink('/health-blog', '📚 Blog', close)}</>
                )}
                {user.role === 'lab' && (
                  <>{navLink('/lab-dashboard', '🔬 Lab Dashboard', close)}{navLink('/health-blog', '📚 Blog', close)}</>
                )}
                {user.role === 'pharmacy' && (
                  <>{navLink('/pharmacy-dashboard', '💊 Dashboard', close)}{navLink('/inventory', '📦 Inventory', close)}{navLink('/health-blog', '📚 Blog', close)}</>
                )}
                {user.role === 'user' && patientLinks(true)}

                <div className="pt-2 border-t border-white/20 space-y-2">
                  {/* Language */}
                  <div className="px-4">
                    <p className="text-xs text-white/60 mb-1">{t('language')}</p>
                    <div className="flex flex-wrap gap-1">
                      {LANGUAGES.slice(0, 6).map(l => (
                        <button key={l.code} onClick={() => changeLang(l.code)}
                          className={`px-2 py-1 rounded-lg text-xs font-semibold ${lang === l.code ? 'bg-white text-blue-600' : 'bg-white/20'}`}>
                          {l.flag} {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-4">
                    <button onClick={toggleDark} className="flex items-center gap-2 text-sm font-medium">
                      {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                    </button>
                  </div>
                  <Link to="/profile" onClick={close} className="flex items-center gap-2 py-2 px-4 hover:bg-white/10 rounded-lg font-medium">
                    👤 {user.name} {roleBadge()}
                  </Link>
                  <button onClick={handleLogout} className="w-full bg-gradient-to-r from-red-500 to-red-600 py-2 px-4 rounded-lg font-semibold">
                    🚪 {t('logout')}
                  </button>
                </div>
              </>
            ) : (
              <>
                {navLink('/health-blog', `📚 ${t('blog')}`, close)}
                {navLink('/login', `🔐 ${t('login')}`, close)}
                <Link to="/register" onClick={close} className="block py-2 px-4 bg-white text-green-600 rounded-lg font-semibold text-center">
                  ✨ {t('register')}
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
