import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const DoctorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0, pending: 0, completed: 0 });
  const [available, setAvailable] = useState(true);

  useEffect(() => { fetchAppointments(); }, []);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/doctors/my-appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setAppointments(data);
      const today = new Date().toDateString();
      setStats({
        total: data.length,
        today: data.filter(a => new Date(a.date).toDateString() === today).length,
        pending: data.filter(a => a.status === 'confirmed').length,
        completed: data.filter(a => a.status === 'completed').length
      });
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/doctors/appointments/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAppointments();
    } catch (err) { alert('Failed to update'); }
  };

  const toggleAvailability = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/doctors/availability', { available: !available }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailable(!available);
    } catch (err) { alert('Failed to update availability'); }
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
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl text-white font-bold shadow-xl">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800">Dr. {user?.name}</h1>
            <p className="text-blue-600 font-semibold">{user?.specialty || 'General Physician'}</p>
            <p className="text-gray-500 text-sm">{user?.email} • {user?.hospital || 'Hospital not set'}</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-sm font-semibold text-gray-600">Availability</span>
            <button onClick={toggleAvailability}
              className={`px-6 py-2 rounded-full font-bold transition-all shadow-lg ${available ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-red-500 text-white hover:bg-red-600'}`}>
              {available ? '🟢 Available' : '🔴 Unavailable'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon="📅" label="Total Appointments" value={stats.total} color="blue" />
          <StatCard icon="🌅" label="Today" value={stats.today} color="cyan" />
          <StatCard icon="⏳" label="Pending" value={stats.pending} color="yellow" />
          <StatCard icon="✅" label="Completed" value={stats.completed} color="green" />
        </div>

        {/* Appointments */}
        <div className="modern-card p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Appointments</h2>
          {appointments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-xl">No appointments yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map(apt => (
                <div key={apt._id} className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-gray-800">👤 {apt.patientName || 'Patient'}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'}`}>
                        {apt.status?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">📅 {new Date(apt.date).toLocaleDateString('en-IN')} • ⏰ {apt.time}</p>
                    <p className="text-gray-600 text-sm">📝 {apt.reason}</p>
                    <p className="text-gray-500 text-sm">📧 {apt.patientEmail}</p>
                  </div>
                  {apt.status === 'confirmed' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(apt._id, 'completed')}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 text-sm">
                        ✅ Complete
                      </button>
                      <button onClick={() => updateStatus(apt._id, 'cancelled')}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 text-sm">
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

export default DoctorDashboard;
