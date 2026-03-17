import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { predictionAPI } from '../services/api';
import HealthRiskScore from '../components/HealthRiskScore';
import DietRecommendation from '../components/DietRecommendation';
import SmartEmergency from '../components/SmartEmergency';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { fetchPredictions(); }, []);

  const fetchPredictions = async () => {
    try {
      const res = await predictionAPI.getHistory();
      setPredictions(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const recentSymptoms = predictions.length > 0 ? predictions[0].symptoms || [] : [];
  const lastDisease = predictions.length > 0 ? predictions[0].predictedDisease : null;

  // Chart data
  const diseaseData = predictions.reduce((acc, p) => {
    const existing = acc.find(d => d.name === p.predictedDisease);
    if (existing) existing.count++;
    else acc.push({ name: p.predictedDisease, count: 1 });
    return acc;
  }, []).slice(0, 5);

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const quickActions = [
    { to: '/symptom-checker', icon: '🔍', label: 'Check Symptoms', color: 'from-blue-500 to-cyan-500' },
    { to: '/voice-assistant', icon: '🎙️', label: 'Voice Assistant', color: 'from-purple-500 to-violet-500' },
    { to: '/report-analyzer', icon: '🔬', label: 'Analyze Report', color: 'from-green-500 to-emerald-500' },
    { to: '/camera', icon: '📷', label: 'Skin Scan', color: 'from-cyan-500 to-blue-500' },
    { to: '/doctors', icon: '👨⚕️', label: 'Find Doctor', color: 'from-orange-500 to-red-500' },
    { to: '/pharmacy', icon: '💊', label: 'Pharmacy', color: 'from-pink-500 to-rose-500' },
    { to: '/lab-tests', icon: '🧪', label: 'Lab Tests', color: 'from-teal-500 to-cyan-500' },
    { to: '/reminders', icon: '⏰', label: 'Reminders', color: 'from-yellow-500 to-amber-500' },
    { to: '/health-dashboard', icon: '📊', label: 'Health Stats', color: 'from-indigo-500 to-blue-500' },
  ];

  const tabs = ['overview', 'analytics', 'diet', 'emergency'];

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="modern-card p-6 mb-6 flex flex-col md:flex-row items-center gap-4 animate-fadeIn">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl font-bold text-white shadow-xl flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Welcome back, {user?.name}! 👋</h1>
            <p className="text-gray-500">Your AI-powered health dashboard</p>
          </div>
          <div className="flex gap-3">
            <Link to="/voice-assistant"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-violet-600 transition-all shadow-lg">
              🎙️ Voice Assistant
            </Link>
            <Link to="/report-analyzer"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
              🔬 Analyze Report
            </Link>
          </div>
        </div>

        {/* Emergency Alert */}
        {recentSymptoms.length > 0 && <div className="mb-6"><SmartEmergency symptoms={recentSymptoms} /></div>}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl font-semibold text-sm capitalize whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                  : 'bg-white/80 text-gray-600 hover:bg-blue-50'
              }`}>
              {tab === 'overview' ? '🏠 Overview' : tab === 'analytics' ? '📊 Analytics' : tab === 'diet' ? '🥗 Diet Plan' : '🚨 Emergency'}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Quick Actions */}
            <div className="grid grid-cols-4 md:grid-cols-9 gap-3">
              {quickActions.map(a => (
                <Link key={a.to} to={a.to}
                  className={`modern-card p-3 text-center bg-gradient-to-br ${a.color} text-white hover:scale-105 transition-all`}>
                  <div className="text-2xl mb-1">{a.icon}</div>
                  <div className="text-xs font-semibold leading-tight">{a.label}</div>
                </Link>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Health Risk Score */}
              <div className="lg:col-span-1">
                <HealthRiskScore />
              </div>

              {/* Recent Predictions */}
              <div className="lg:col-span-2 modern-card p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">🏥 Recent Predictions</h2>
                  <Link to="/history" className="text-blue-500 text-sm font-semibold hover:underline">View All →</Link>
                </div>
                {loading ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse"></div>)}
                  </div>
                ) : predictions.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <div className="text-5xl mb-3">🔍</div>
                    <p>No predictions yet.</p>
                    <Link to="/symptom-checker" className="mt-3 inline-block px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-semibold">
                      Check Symptoms
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {predictions.slice(0, 4).map((p, i) => (
                      <div key={p._id} className="flex items-center gap-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-800">{p.predictedDisease}</p>
                          <p className="text-xs text-gray-500 truncate">Symptoms: {p.symptoms?.join(', ')}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                            {(p.confidence * 100).toFixed(0)}%
                          </span>
                          <p className="text-xs text-gray-400 mt-1">{new Date(p.createdAt).toLocaleDateString('en-IN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Health Tips */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">💡 Daily Health Tips</h2>
              <div className="grid md:grid-cols-5 gap-3">
                {[
                  { icon: '💧', tip: 'Drink 8 glasses of water daily' },
                  { icon: '🏃', tip: 'Exercise 30 minutes every day' },
                  { icon: '🥗', tip: 'Eat balanced diet with fruits' },
                  { icon: '😴', tip: 'Get 7-8 hours of sleep' },
                  { icon: '🧘', tip: 'Practice stress management' }
                ].map((t, i) => (
                  <div key={i} className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100 text-center">
                    <div className="text-3xl mb-2">{t.icon}</div>
                    <p className="text-xs text-gray-600">{t.tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: 'Total Predictions', value: predictions.length, icon: '🔍', color: 'blue' },
                { label: 'Avg Confidence', value: predictions.length ? `${(predictions.reduce((s, p) => s + p.confidence, 0) / predictions.length * 100).toFixed(0)}%` : '0%', icon: '🎯', color: 'green' },
                { label: 'Unique Diseases', value: new Set(predictions.map(p => p.predictedDisease)).size, icon: '🏥', color: 'purple' }
              ].map(s => (
                <div key={s.label} className={`modern-card p-6 text-center border-t-4 border-${s.color}-500`}>
                  <div className="text-4xl mb-2">{s.icon}</div>
                  <div className={`text-3xl font-bold text-${s.color}-600`}>{s.value}</div>
                  <div className="text-gray-600 text-sm">{s.label}</div>
                </div>
              ))}
            </div>

            {diseaseData.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="modern-card p-6">
                  <h3 className="font-bold text-gray-800 mb-4">📊 Disease Frequency</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={diseaseData}>
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="modern-card p-6">
                  <h3 className="font-bold text-gray-800 mb-4">🥧 Disease Distribution</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={diseaseData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {diseaseData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* DIET TAB */}
        {activeTab === 'diet' && (
          <div className="animate-fadeIn">
            <DietRecommendation disease={lastDisease} />
          </div>
        )}

        {/* EMERGENCY TAB */}
        {activeTab === 'emergency' && (
          <div className="space-y-6 animate-fadeIn">
            <SmartEmergency symptoms={recentSymptoms} />
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🆘 Emergency Contacts & Numbers</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { name: 'Ambulance', number: '102', icon: '🚑', color: 'red' },
                  { name: 'Emergency', number: '108', icon: '🏥', color: 'orange' },
                  { name: 'Police', number: '100', icon: '👮', color: 'blue' },
                  { name: 'Fire', number: '101', icon: '🚒', color: 'red' },
                  { name: 'Women Helpline', number: '1091', icon: '👩', color: 'pink' },
                  { name: 'Child Helpline', number: '1098', icon: '👶', color: 'green' },
                ].map(c => (
                  <a key={c.name} href={`tel:${c.number}`}
                    className={`p-4 bg-${c.color}-50 border-2 border-${c.color}-200 rounded-xl flex items-center gap-3 hover:scale-105 transition-all`}>
                    <span className="text-3xl">{c.icon}</span>
                    <div>
                      <p className="font-bold text-gray-800">{c.name}</p>
                      <p className={`text-${c.color}-600 font-bold text-lg`}>{c.number}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
