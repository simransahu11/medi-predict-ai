import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const LabDashboard = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0, pending: 0, completed: 0 });

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/lab/my-bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setBookings(data);
      const today = new Date().toDateString();
      setStats({
        total: data.length,
        today: data.filter(b => new Date(b.date).toDateString() === today).length,
        pending: data.filter(b => b.status === 'booked').length,
        completed: data.filter(b => b.status === 'completed').length
      });
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/lab/bookings/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBookings();
    } catch (err) { alert('Failed to update'); }
  };

  const StatCard = ({ icon, label, value, color }) => (
    <div className={`modern-card p-6 text-center border-t-4 border-${color}-500`}>
      <div className="text-4xl mb-2">{icon}</div>
      <div className={`text-3xl font-bold text-${color}-600`}>{value}</div>
      <div className="text-gray-600 font-medium">{label}</div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="modern-card p-6 mb-6 flex flex-col md:flex-row items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl text-white font-bold shadow-xl">
            🔬
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800">{user?.labName || user?.name}</h1>
            <p className="text-purple-600 font-semibold">Lab Coordinator</p>
            <p className="text-gray-500 text-sm">{user?.email} • {user?.labCity || 'City not set'}</p>
            {user?.labAddress && <p className="text-gray-500 text-sm">📍 {user.labAddress}</p>}
          </div>
          <div className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-bold">
            🔬 Lab Active
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon="🧪" label="Total Bookings" value={stats.total} color="purple" />
          <StatCard icon="🌅" label="Today" value={stats.today} color="blue" />
          <StatCard icon="⏳" label="Pending" value={stats.pending} color="yellow" />
          <StatCard icon="✅" label="Completed" value={stats.completed} color="green" />
        </div>

        {/* Bookings */}
        <div className="modern-card p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🧾 Test Bookings</h2>
          {bookings.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-xl">No bookings yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking._id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-gray-800">👤 {booking.patientName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'}`}>
                        {booking.status?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-purple-700 font-semibold">🧪 {booking.testName}</p>
                    <p className="text-gray-600 text-sm">📅 {new Date(booking.date).toLocaleDateString('en-IN')} • ⏰ {booking.time}</p>
                    <p className="text-gray-600 text-sm">🏠 Collection: {booking.collectionType || 'Lab Visit'}</p>
                    <p className="text-gray-500 text-sm">📞 {booking.phone} • 📧 {booking.email}</p>
                  </div>
                  {booking.status === 'booked' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(booking._id, 'sample_collected')}
                        className="px-3 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 text-sm">
                        🧪 Collected
                      </button>
                      <button onClick={() => updateStatus(booking._id, 'completed')}
                        className="px-3 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 text-sm">
                        ✅ Done
                      </button>
                      <button onClick={() => updateStatus(booking._id, 'cancelled')}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 text-sm">
                        ❌ Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabDashboard;
