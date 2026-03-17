import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const PharmacyDashboard = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0, pending: 0, delivered: 0 });

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/pharmacy/my-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setOrders(data);
      const today = new Date().toDateString();
      setStats({
        total: data.length,
        today: data.filter(o => new Date(o.createdAt).toDateString() === today).length,
        pending: data.filter(o => o.status === 'pending').length,
        delivered: data.filter(o => o.status === 'delivered').length
      });
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/pharmacy/orders/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
    } catch (err) { alert('Failed to update'); }
  };

  const StatCard = ({ icon, label, value, color }) => (
    <div className={`modern-card p-6 text-center border-t-4 border-${color}-500`}>
      <div className="text-4xl mb-2">{icon}</div>
      <div className={`text-3xl font-bold text-${color}-600`}>{value}</div>
      <div className="text-gray-600 font-medium">{label}</div>
    </div>
  );

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700'
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="modern-card p-6 mb-6 flex flex-col md:flex-row items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-4xl text-white font-bold shadow-xl">
            💊
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800">{user?.pharmacyName || user?.name}</h1>
            <p className="text-green-600 font-semibold">Pharmacy Manager</p>
            <p className="text-gray-500 text-sm">{user?.email} • {user?.pharmacyCity || 'City not set'}</p>
            {user?.pharmacyAddress && <p className="text-gray-500 text-sm">📍 {user.pharmacyAddress}</p>}
          </div>
          <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-bold">
            💊 Pharmacy Active
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon="📦" label="Total Orders" value={stats.total} color="green" />
          <StatCard icon="🌅" label="Today" value={stats.today} color="blue" />
          <StatCard icon="⏳" label="Pending" value={stats.pending} color="yellow" />
          <StatCard icon="✅" label="Delivered" value={stats.delivered} color="emerald" />
        </div>

        {/* Orders */}
        <div className="modern-card p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🛒 Medicine Orders</h2>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-xl">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order._id} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-gray-800">👤 {order.customerName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}`}>
                        {order.status?.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {order.items?.map((item, i) => (
                        <span key={i} className="px-2 py-0.5 bg-white border border-green-200 rounded-full text-xs text-gray-700">
                          💊 {item.name} x{item.qty}
                        </span>
                      ))}
                    </div>
                    <p className="text-green-700 font-bold">💰 ₹{order.totalAmount}</p>
                    <p className="text-gray-500 text-sm">📞 {order.phone} • 📍 {order.address}</p>
                    <p className="text-gray-400 text-xs">🕐 {new Date(order.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  {order.status === 'pending' && (
                    <div className="flex flex-col gap-2">
                      <button onClick={() => updateStatus(order._id, 'processing')}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 text-sm">
                        🔄 Process
                      </button>
                      <button onClick={() => updateStatus(order._id, 'shipped')}
                        className="px-4 py-2 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 text-sm">
                        🚚 Ship
                      </button>
                      <button onClick={() => updateStatus(order._id, 'delivered')}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 text-sm">
                        ✅ Delivered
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

export default PharmacyDashboard;
