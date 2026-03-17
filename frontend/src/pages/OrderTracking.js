import React, { useState, useEffect } from 'react';
import axios from 'axios';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];
const STEP_INFO = {
  pending:    { icon: '📦', label: 'Order Placed',  desc: 'Your order has been received' },
  processing: { icon: '⚙️', label: 'Processing',    desc: 'Pharmacy is preparing your order' },
  shipped:    { icon: '🚚', label: 'Shipped',        desc: 'Your order is on the way' },
  delivered:  { icon: '✅', label: 'Delivered',      desc: 'Order delivered successfully' },
};

const OrderTracking = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/pharmacy/orders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(res.data);
        if (res.data.length > 0) setSelected(res.data[0]);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const getStepIndex = (status) => STEPS.indexOf(status === 'cancelled' ? 'pending' : status);

  const statusColor = (status) => ({
    pending: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  }[status] || 'bg-gray-100 text-gray-600');

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl animate-pulse mb-4">🚚</div><p className="text-gray-500">Loading orders...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="modern-card p-6 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-500 flex items-center justify-center text-3xl shadow-xl">🚚</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Order Tracking</h1>
              <p className="text-gray-500">Track your medicine orders in real-time</p>
            </div>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-xl font-semibold">No orders found</p>
            <p className="text-sm mt-2">Place a medicine order from the Pharmacy page</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Orders List */}
            <div className="modern-card overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-purple-500 to-violet-500 text-white">
                <p className="font-bold">📦 My Orders ({orders.length})</p>
              </div>
              <div className="divide-y divide-gray-50">
                {orders.map(order => (
                  <button key={order._id} onClick={() => setSelected(order)}
                    className={`w-full p-4 text-left hover:bg-purple-50 transition-all ${selected?._id === order._id ? 'bg-purple-50' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-gray-800 text-sm">#{order._id?.slice(-6).toUpperCase()}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusColor(order.status)}`}>{order.status?.toUpperCase()}</span>
                    </div>
                    <p className="text-xs text-gray-500">{order.items?.length || 0} items • ₹{order.totalAmount}</p>
                    <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Order Detail + Tracking */}
            <div className="lg:col-span-2 space-y-4">
              {selected && (
                <>
                  {/* Order Info */}
                  <div className="modern-card p-6 animate-fadeIn">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-800">Order #{selected._id?.slice(-6).toUpperCase()}</h2>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${statusColor(selected.status)}`}>{selected.status?.toUpperCase()}</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">📅 Ordered</p>
                        <p className="font-semibold">{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">💰 Total Amount</p>
                        <p className="font-semibold text-green-600">₹{selected.totalAmount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">📍 Delivery Address</p>
                        <p className="font-semibold">{selected.address}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">📞 Phone</p>
                        <p className="font-semibold">{selected.phone}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-600 mb-2">💊 Items Ordered</p>
                      <div className="flex flex-wrap gap-2">
                        {selected.items?.map((item, i) => (
                          <span key={i} className="px-3 py-1 bg-green-50 border border-green-200 rounded-full text-sm font-semibold text-green-700">
                            {item.name} × {item.qty} — ₹{item.price * item.qty}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Tracking Timeline */}
                  {selected.status !== 'cancelled' ? (
                    <div className="modern-card p-6 animate-fadeIn">
                      <h2 className="text-xl font-bold text-gray-800 mb-6">📍 Tracking Progress</h2>
                      <div className="relative">
                        {/* Progress bar */}
                        <div className="absolute top-6 left-6 right-6 h-1 bg-gray-200 rounded-full">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full transition-all duration-700"
                            style={{ width: `${(getStepIndex(selected.status) / (STEPS.length - 1)) * 100}%` }} />
                        </div>
                        <div className="grid grid-cols-4 gap-2 relative">
                          {STEPS.map((step, i) => {
                            const currentIdx = getStepIndex(selected.status);
                            const isDone = i <= currentIdx;
                            const isCurrent = i === currentIdx;
                            const info = STEP_INFO[step];
                            return (
                              <div key={step} className="flex flex-col items-center text-center">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl mb-3 transition-all shadow-lg ${isDone ? 'bg-gradient-to-br from-purple-500 to-violet-500 text-white scale-110' : 'bg-gray-100 text-gray-400'} ${isCurrent ? 'ring-4 ring-purple-200 animate-pulse' : ''}`}>
                                  {info.icon}
                                </div>
                                <p className={`text-sm font-bold ${isDone ? 'text-purple-700' : 'text-gray-400'}`}>{info.label}</p>
                                <p className="text-xs text-gray-400 mt-1 hidden md:block">{info.desc}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {selected.status === 'delivered' && (
                        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                          <p className="text-green-700 font-bold text-lg">🎉 Order Delivered Successfully!</p>
                          <p className="text-green-600 text-sm mt-1">Thank you for using MediPredict AI Pharmacy</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="modern-card p-6 text-center animate-fadeIn">
                      <div className="text-5xl mb-3">❌</div>
                      <p className="text-xl font-bold text-red-600">Order Cancelled</p>
                      <p className="text-gray-500 text-sm mt-2">This order has been cancelled. Contact support for refund queries.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
