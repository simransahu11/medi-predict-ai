import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MedicineReminder = () => {
  const [reminders, setReminders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    time: 'morning',
    frequency: 'daily',
    startDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchReminders();
    checkReminders();
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const fetchReminders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/reminders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const checkReminders = () => {
    const now = new Date();
    const currentHour = now.getHours();
    
    reminders.forEach(reminder => {
      const reminderTime = reminder.time === 'morning' ? 8 : reminder.time === 'afternoon' ? 14 : 20;
      if (currentHour === reminderTime && Notification.permission === 'granted') {
        new Notification('💊 Medicine Reminder', {
          body: `Time to take ${reminder.medicineName} - ${reminder.dosage}`,
          icon: '💊'
        });
      }
    });
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const addReminder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/reminders', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReminders();
      setShowForm(false);
      setFormData({
        medicineName: '',
        dosage: '',
        time: 'morning',
        frequency: 'daily',
        startDate: new Date().toISOString().split('T')[0]
      });
      alert('✅ Reminder added successfully!');
    } catch (err) {
      alert('Failed to add reminder');
    }
  };

  const deleteReminder = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/reminders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const timeIcons = {
    morning: '🌅',
    afternoon: '☀️',
    evening: '🌙'
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl md:text-5xl font-bold text-center mb-8 gradient-text animate-fadeIn">
          ⏰ Medicine Reminder
        </h1>

        {/* Enable Notifications */}
        {Notification.permission === 'default' && (
          <div className="modern-card p-4 mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🔔</span>
                <p className="text-gray-700">Enable notifications to receive medicine reminders</p>
              </div>
              <button
                onClick={requestNotificationPermission}
                className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all"
              >
                Enable
              </button>
            </div>
          </div>
        )}

        {/* Add Reminder Button */}
        <div className="mb-6 text-center">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
          >
            {showForm ? '✕ Cancel' : '➕ Add New Reminder'}
          </button>
        </div>

        {/* Add Reminder Form */}
        {showForm && (
          <div className="modern-card p-6 mb-6 animate-fadeIn">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Add Medicine Reminder</h2>
            <form onSubmit={addReminder} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">💊 Medicine Name</label>
                <input
                  type="text"
                  required
                  value={formData.medicineName}
                  onChange={(e) => setFormData({...formData, medicineName: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all"
                  placeholder="e.g., Paracetamol"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">💉 Dosage</label>
                <input
                  type="text"
                  required
                  value={formData.dosage}
                  onChange={(e) => setFormData({...formData, dosage: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all"
                  placeholder="e.g., 500mg, 1 tablet"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">⏰ Time</label>
                <select
                  value={formData.time}
                  onChange={(e) => setFormData({...formData, time: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all"
                >
                  <option value="morning">🌅 Morning (8:00 AM)</option>
                  <option value="afternoon">☀️ Afternoon (2:00 PM)</option>
                  <option value="evening">🌙 Evening (8:00 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Frequency</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">📆 Start Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg"
              >
                ✅ Add Reminder
              </button>
            </form>
          </div>
        )}

        {/* Reminders List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📋 Your Reminders</h2>
          {reminders.length === 0 ? (
            <div className="modern-card p-8 text-center">
              <div className="text-6xl mb-4">💊</div>
              <p className="text-gray-500">No reminders set yet</p>
            </div>
          ) : (
            reminders.map((reminder, idx) => (
              <div key={idx} className="modern-card p-5 card-hover">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{timeIcons[reminder.time]}</div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{reminder.medicineName}</h3>
                      <p className="text-sm text-gray-600">Dosage: {reminder.dosage}</p>
                      <p className="text-sm text-gray-600">
                        {reminder.time.charAt(0).toUpperCase() + reminder.time.slice(1)} • {reminder.frequency}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteReminder(reminder._id)}
                    className="text-red-500 hover:text-red-700 text-2xl transition-all"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicineReminder;
