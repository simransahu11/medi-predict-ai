import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const STATUS_COLOR = {
  booked: 'bg-yellow-100 text-yellow-700',
  sample_collected: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const LabReportViewer = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const printRef = useRef();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/lab/my-tests', { headers: headers() });
        setBookings(res.data);
        if (res.data.length > 0) setSelected(res.data[0]);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  // Build trend data from completed bookings grouped by test name (reserved for future use)
  // eslint-disable-next-line no-unused-vars
  const trendData = () => {
    const completed = bookings.filter(b => b.status === 'completed');
    const byTest = {};
    completed.forEach(b => {
      if (!byTest[b.testName]) byTest[b.testName] = [];
      byTest[b.testName].push({ date: new Date(b.date).toLocaleDateString('en-IN'), count: 1 });
    });
    return byTest;
  };

  const testCounts = bookings.reduce((acc, b) => {
    acc[b.testName] = (acc[b.testName] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(testCounts).map(([name, count]) => ({ name: name.length > 15 ? name.slice(0, 15) + '…' : name, count }));

  const downloadReport = async (booking) => {
    setSelected(booking);
    setTimeout(async () => {
      if (!printRef.current) return;
      const canvas = await html2canvas(printRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, w, h);
      pdf.save(`LabReport_${booking.testName}_${booking._id?.slice(-6)}.pdf`);
    }, 300);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl animate-pulse mb-4">🧪</div><p className="text-gray-500">Loading lab reports...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="modern-card p-6 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl shadow-xl">🧪</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Lab Reports</h1>
              <p className="text-gray-500">{bookings.length} total tests • {bookings.filter(b => b.status === 'completed').length} completed</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Tests', value: bookings.length, icon: '🧪', color: 'purple' },
            { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, icon: '✅', color: 'green' },
            { label: 'Pending', value: bookings.filter(b => b.status === 'booked').length, icon: '⏳', color: 'yellow' },
            { label: 'Home Collection', value: bookings.filter(b => b.collectionType === 'Home').length, icon: '🏠', color: 'blue' },
          ].map(s => (
            <div key={s.label} className={`modern-card p-4 text-center border-t-4 border-${s.color}-500`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['list', 'analytics'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl font-semibold text-sm capitalize transition-all ${activeTab === tab ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' : 'bg-white/80 text-gray-600 hover:bg-purple-50'}`}>
              {tab === 'list' ? '📋 My Tests' : '📊 Analytics'}
            </button>
          ))}
        </div>

        {/* LIST TAB */}
        {activeTab === 'list' && (
          bookings.length === 0 ? (
            <div className="modern-card p-12 text-center text-gray-400">
              <div className="text-6xl mb-4">🧪</div>
              <p className="text-xl font-semibold">No lab tests booked yet</p>
              <p className="text-sm mt-2">Book a lab test from the Lab Tests page</p>
            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              {bookings.map(booking => (
                <div key={booking._id} className="modern-card p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg flex-shrink-0">🧪</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <h3 className="font-bold text-gray-800 text-lg">{booking.testName}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_COLOR[booking.status] || 'bg-gray-100 text-gray-600'}`}>
                          {booking.status?.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                        <span>📅 {booking.date}</span>
                        {booking.time && <span>⏰ {booking.time}</span>}
                        <span>🏠 {booking.collectionType || 'Lab Visit'}</span>
                        {booking.phone && <span>📞 {booking.phone}</span>}
                      </div>
                      {booking.address && <p className="text-gray-400 text-xs mt-1">📍 {booking.address}</p>}
                    </div>
                    {booking.status === 'completed' && (
                      <button onClick={() => downloadReport(booking)}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold text-sm hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg flex-shrink-0">
                        📥 Download PDF
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fadeIn">
            {chartData.length > 0 ? (
              <>
                <div className="modern-card p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">📊 Test Frequency</h2>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="modern-card p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">🧪 Tests Breakdown</h2>
                  <div className="space-y-3">
                    {Object.entries(testCounts).map(([name, count]) => (
                      <div key={name} className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-gray-700 w-48 truncate">{name}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                            style={{ width: `${(count / Math.max(...Object.values(testCounts))) * 100}%` }} />
                        </div>
                        <span className="text-sm font-bold text-purple-600 w-8 text-right">{count}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="modern-card p-12 text-center text-gray-400">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-xl font-semibold">No analytics data yet</p>
              </div>
            )}
          </div>
        )}

        {/* Hidden PDF template */}
        {selected && selected.status === 'completed' && (
          <div ref={printRef} style={{ position: 'fixed', left: '-9999px', top: 0, width: '794px', background: 'white', padding: '40px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ borderBottom: '3px solid #8b5cf6', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 style={{ color: '#8b5cf6', fontSize: '26px', margin: 0 }}>🏥 MediPredict AI</h1>
                <p style={{ color: '#666', margin: '4px 0 0', fontSize: '14px' }}>Lab Test Report</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#666', fontSize: '12px' }}>Report ID: {selected._id?.slice(-8).toUpperCase()}</p>
                <p style={{ color: '#666', fontSize: '12px' }}>Date: {selected.date}</p>
              </div>
            </div>
            <div style={{ background: '#f5f3ff', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
              <h2 style={{ color: '#7c3aed', margin: '0 0 12px', fontSize: '20px' }}>🧪 {selected.testName}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div><p style={{ color: '#666', fontSize: '12px', margin: 0 }}>PATIENT NAME</p><p style={{ fontWeight: 'bold', margin: '2px 0 0' }}>{selected.patientName}</p></div>
                <div><p style={{ color: '#666', fontSize: '12px', margin: 0 }}>COLLECTION TYPE</p><p style={{ fontWeight: 'bold', margin: '2px 0 0' }}>{selected.collectionType || 'Lab Visit'}</p></div>
                <div><p style={{ color: '#666', fontSize: '12px', margin: 0 }}>PHONE</p><p style={{ fontWeight: 'bold', margin: '2px 0 0' }}>{selected.phone}</p></div>
                <div><p style={{ color: '#666', fontSize: '12px', margin: 0 }}>STATUS</p><p style={{ fontWeight: 'bold', color: '#059669', margin: '2px 0 0' }}>COMPLETED ✅</p></div>
              </div>
            </div>
            {selected.address && (
              <div style={{ marginBottom: '20px' }}>
                <p style={{ color: '#666', fontSize: '12px' }}>ADDRESS</p>
                <p style={{ fontWeight: 'bold' }}>{selected.address}</p>
              </div>
            )}
            <div style={{ background: '#fef9c3', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <p style={{ fontWeight: 'bold', margin: '0 0 6px', color: '#92400e' }}>📝 Note:</p>
              <p style={{ margin: 0, fontSize: '13px', color: '#78350f' }}>Please consult your doctor to interpret these results. This report is for reference only.</p>
            </div>
            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#9ca3af' }}>
              <span>Generated by MediPredict AI</span>
              <span>{new Date().toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LabReportViewer;
