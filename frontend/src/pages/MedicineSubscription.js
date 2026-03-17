import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/subscriptions';
const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const FREQ_LABELS = {
  daily: '📅 Daily', weekly: '📅 Weekly', every_15_days: '📅 Every 15 Days',
  monthly: '📅 Monthly', every_30_days: '📅 Every 30 Days'
};

const MedicineSubscription = () => {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ medicineName: '', dosage: '', frequency: 'monthly', quantity: 1, price: '', notes: '' });

  useEffect(() => { fetchSubs(); }, []);

  const fetchSubs = async () => {
    try {
      const res = await axios.get(API, { headers: headers() });
      setSubs(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const subscribe = async () => {
    if (!form.medicineName) return showMsg('❌ Medicine name required');
    try {
      await axios.post(API, form, { headers: headers() });
      showMsg('✅ Subscription created!');
      setShowForm(false);
      setForm({ medicineName: '', dosage: '', frequency: 'monthly', quantity: 1, price: '', notes: '' });
      fetchSubs();
    } catch { showMsg('❌ Failed to subscribe'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/${id}`, { status }, { headers: headers() });
      showMsg(status === 'paused' ? '⏸️ Paused' : status === 'active' ? '▶️ Resumed' : '❌ Cancelled');
      fetchSubs();
    } catch { showMsg('❌ Failed'); }
  };

  const inputCls = "w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white";

  const statusColor = (s) => ({ active: 'bg-green-100 text-green-700', paused: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-red-100 text-red-700' }[s] || 'bg-gray-100 text-gray-600');

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="modern-card p-6 mb-6 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-3xl shadow-xl">🔄</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Medicine Subscriptions</h1>
              <p className="text-gray-500">Auto-delivery for your regular medicines</p>
            </div>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
            ➕ Subscribe
          </button>
        </div>

        {msg && <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-semibold text-sm">{msg}</div>}

        {/* How it works */}
        <div className="modern-card p-5 mb-6">
          <h2 className="font-bold text-gray-800 mb-3">ℹ️ How Medicine Subscription Works</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: '💊', title: 'Choose Medicine', desc: 'Select your regular medicine and dosage' },
              { icon: '📅', title: 'Set Frequency', desc: 'Daily, weekly, monthly — you decide' },
              { icon: '🚚', title: 'Auto Delivery', desc: 'We deliver before you run out' },
            ].map(s => (
              <div key={s.title} className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{s.title}</p>
                  <p className="text-gray-500 text-xs">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="modern-card p-6 mb-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-gray-800 mb-4">➕ New Subscription</h2>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Medicine Name *</label>
                <input value={form.medicineName} onChange={e => setForm(f => ({ ...f, medicineName: e.target.value }))} className={inputCls} placeholder="e.g. Metformin 500mg" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Dosage</label>
                <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} className={inputCls} placeholder="e.g. 1 tablet twice daily" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Delivery Frequency</label>
                <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))} className={inputCls}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="every_15_days">Every 15 Days</option>
                  <option value="monthly">Monthly</option>
                  <option value="every_30_days">Every 30 Days</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Quantity per Delivery</label>
                <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Estimated Price (₹)</label>
                <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className={inputCls} placeholder="0" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Notes</label>
                <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={inputCls} placeholder="Special instructions" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={subscribe} className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
                🔄 Start Subscription
              </button>
              <button onClick={() => setShowForm(false)} className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        )}

        {/* Subscriptions List */}
        {loading ? (
          <div className="space-y-4">{[1,2].map(i => <div key={i} className="h-28 bg-white/60 rounded-2xl animate-pulse" />)}</div>
        ) : subs.length === 0 ? (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">🔄</div>
            <p className="text-xl font-semibold">No subscriptions yet</p>
            <p className="text-sm mt-2">Subscribe to your regular medicines for hassle-free delivery</p>
          </div>
        ) : (
          <div className="space-y-4">
            {subs.map(sub => (
              <div key={sub._id} className="modern-card p-5 animate-fadeIn">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-2xl shadow-lg flex-shrink-0">💊</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap mb-1">
                      <h3 className="font-bold text-gray-800 text-lg">{sub.medicineName}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusColor(sub.status)}`}>{sub.status?.toUpperCase()}</span>
                    </div>
                    {sub.dosage && <p className="text-gray-500 text-sm">💊 {sub.dosage}</p>}
                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                      <span>{FREQ_LABELS[sub.frequency]}</span>
                      <span>📦 Qty: {sub.quantity}</span>
                      {sub.price && <span>💰 ₹{sub.price}/delivery</span>}
                      {sub.nextDelivery && <span>🚚 Next: {new Date(sub.nextDelivery).toLocaleDateString('en-IN')}</span>}
                    </div>
                    {sub.notes && <p className="text-gray-400 text-xs mt-1">📝 {sub.notes}</p>}
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {sub.status === 'active' && (
                      <button onClick={() => updateStatus(sub._id, 'paused')}
                        className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-bold hover:bg-yellow-200">⏸️ Pause</button>
                    )}
                    {sub.status === 'paused' && (
                      <button onClick={() => updateStatus(sub._id, 'active')}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200">▶️ Resume</button>
                    )}
                    {sub.status !== 'cancelled' && (
                      <button onClick={() => updateStatus(sub._id, 'cancelled')}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold hover:bg-red-200">❌ Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineSubscription;
