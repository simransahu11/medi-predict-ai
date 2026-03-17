import React, { useState, useEffect } from 'react';
import axios from 'axios';

const colorMap = {
  prediction: { bg: 'from-blue-500 to-cyan-500', light: 'bg-blue-50 border-blue-200', dot: 'bg-blue-500' },
  appointment: { bg: 'from-green-500 to-emerald-500', light: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
  order: { bg: 'from-purple-500 to-violet-500', light: 'bg-purple-50 border-purple-200', dot: 'bg-purple-500' },
  lab: { bg: 'from-orange-500 to-amber-500', light: 'bg-orange-50 border-orange-200', dot: 'bg-orange-500' },
  reminder: { bg: 'from-cyan-500 to-teal-500', light: 'bg-cyan-50 border-cyan-200', dot: 'bg-cyan-500' },
};

const statusBadge = (status) => {
  if (!status) return null;
  const colors = {
    completed: 'bg-green-100 text-green-700', confirmed: 'bg-blue-100 text-blue-700',
    pending: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-red-100 text-red-700',
    delivered: 'bg-green-100 text-green-700', booked: 'bg-blue-100 text-blue-700',
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${colors[status] || 'bg-gray-100 text-gray-600'}`}>{status.toUpperCase()}</span>;
};

const HealthTimeline = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/timeline', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filters = ['all', 'prediction', 'appointment', 'order', 'lab', 'reminder'];
  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter);

  const groupByDate = (evts) => {
    const groups = {};
    evts.forEach(e => {
      const d = new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      if (!groups[d]) groups[d] = [];
      groups[d].push(e);
    });
    return groups;
  };

  const grouped = groupByDate(filtered);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="modern-card p-6 mb-6 text-center animate-fadeIn">
          <div className="text-5xl mb-3">📅</div>
          <h1 className="text-3xl font-bold gradient-text">Health Timeline</h1>
          <p className="text-gray-500 mt-1">Your complete health activity history</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {[
            { type: 'prediction', icon: '🔍', label: 'Predictions', color: 'blue' },
            { type: 'appointment', icon: '👨⚕️', label: 'Appointments', color: 'green' },
            { type: 'order', icon: '💊', label: 'Orders', color: 'purple' },
            { type: 'lab', icon: '🧪', label: 'Lab Tests', color: 'orange' },
            { type: 'reminder', icon: '⏰', label: 'Reminders', color: 'cyan' },
          ].map(s => (
            <div key={s.type} className={`modern-card p-3 text-center cursor-pointer border-t-4 border-${s.color}-500 ${filter === s.type ? 'ring-2 ring-blue-400' : ''}`}
              onClick={() => setFilter(filter === s.type ? 'all' : s.type)}>
              <div className="text-2xl">{s.icon}</div>
              <div className={`text-xl font-bold text-${s.color}-600`}>{events.filter(e => e.type === s.type).length}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm capitalize transition-all ${filter === f ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg' : 'bg-white/80 text-gray-600 hover:bg-blue-50'}`}>
              {f === 'all' ? '🌐 All Events' : f === 'prediction' ? '🔍 Predictions' : f === 'appointment' ? '👨⚕️ Appointments' : f === 'order' ? '💊 Orders' : f === 'lab' ? '🧪 Lab Tests' : '⏰ Reminders'}
            </button>
          ))}
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-24 bg-white/60 rounded-2xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-xl font-semibold">No events found</p>
            <p className="text-sm mt-2">Start using MediPredict AI to build your health timeline</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([date, dayEvents]) => (
              <div key={date}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-blue-200" />
                  <span className="px-4 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full text-sm font-bold shadow-lg">
                    📆 {date}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-blue-200" />
                </div>
                <div className="relative pl-8 space-y-4">
                  {/* Vertical line */}
                  <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-300 to-transparent" />
                  {dayEvents.map((event, idx) => {
                    const c = colorMap[event.type] || colorMap.prediction;
                    return (
                      <div key={event.id || idx} className="relative animate-fadeIn">
                        {/* Dot */}
                        <div className={`absolute -left-5 top-4 w-4 h-4 rounded-full ${c.dot} border-2 border-white shadow-md`} />
                        <div className={`p-4 rounded-2xl border ${c.light} hover:shadow-md transition-all`}>
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-xl flex-shrink-0 shadow-md`}>
                              {event.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-gray-800">{event.title}</p>
                                {statusBadge(event.status)}
                                {event.confidence && (
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                                    {(event.confidence * 100).toFixed(0)}% confidence
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-500 text-sm mt-0.5">{event.description}</p>
                              <p className="text-gray-400 text-xs mt-1">
                                🕐 {new Date(event.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthTimeline;
