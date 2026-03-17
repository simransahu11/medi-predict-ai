import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const API = 'http://localhost:5000/api/inventory';
const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const PharmacyInventory = () => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    medicineName: '', genericName: '', category: '', quantity: 0,
    unit: 'strips', price: '', mrp: '', manufacturer: '',
    lowStockThreshold: 10, reorderLevel: 20
  });

  useEffect(() => { fetchInventory(); }, []);

  const fetchInventory = async () => {
    try {
      const res = await axios.get(API, { headers: headers() });
      setItems(res.data.items || []);
      setLowStock(res.data.lowStock || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const resetForm = () => {
    setForm({ medicineName: '', genericName: '', category: '', quantity: 0, unit: 'strips', price: '', mrp: '', manufacturer: '', lowStockThreshold: 10, reorderLevel: 20 });
    setEditItem(null);
    setShowForm(false);
  };

  const saveItem = async () => {
    if (!form.medicineName) return showMsg('❌ Medicine name required');
    try {
      if (editItem) {
        await axios.put(`${API}/${editItem._id}`, form, { headers: headers() });
        showMsg('✅ Updated!');
      } else {
        await axios.post(API, form, { headers: headers() });
        showMsg('✅ Medicine added!');
      }
      resetForm();
      fetchInventory();
    } catch { showMsg('❌ Failed to save'); }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      await axios.delete(`${API}/${id}`, { headers: headers() });
      showMsg('🗑️ Deleted');
      fetchInventory();
    } catch { showMsg('❌ Failed'); }
  };

  const startEdit = (item) => {
    setForm({ ...item });
    setEditItem(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inputCls = "w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white";
  const filtered = items.filter(i => i.medicineName?.toLowerCase().includes(search.toLowerCase()));

  if (user?.role !== 'pharmacy') return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="modern-card p-8 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <p className="text-xl font-bold text-gray-700">Pharmacy Access Only</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="modern-card p-6 mb-6 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-3xl shadow-xl">📦</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Medicine Inventory</h1>
              <p className="text-gray-500">{items.length} medicines • {lowStock.length} low stock alerts</p>
            </div>
          </div>
          <button onClick={() => { resetForm(); setShowForm(!showForm); }}
            className="px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
            ➕ Add Medicine
          </button>
        </div>

        {msg && <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-semibold text-sm animate-fadeIn">{msg}</div>}

        {/* Low Stock Alerts */}
        {lowStock.length > 0 && (
          <div className="modern-card p-5 mb-6 border-l-4 border-red-500 animate-fadeIn">
            <h2 className="font-bold text-red-600 mb-3">⚠️ Low Stock Alerts ({lowStock.length})</h2>
            <div className="flex flex-wrap gap-2">
              {lowStock.map(item => (
                <span key={item._id} className="px-3 py-1 bg-red-50 border border-red-200 rounded-full text-sm font-semibold text-red-700">
                  💊 {item.medicineName} — {item.quantity} {item.unit} left
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: '💊', label: 'Total Medicines', value: items.length, color: 'green' },
            { icon: '⚠️', label: 'Low Stock', value: lowStock.length, color: 'red' },
            { icon: '📦', label: 'Total Units', value: items.reduce((s, i) => s + (i.quantity || 0), 0), color: 'blue' },
            { icon: '💰', label: 'Avg Price', value: items.length ? `₹${(items.reduce((s, i) => s + (i.price || 0), 0) / items.length).toFixed(0)}` : '₹0', color: 'purple' },
          ].map(s => (
            <div key={s.label} className={`modern-card p-4 text-center border-t-4 border-${s.color}-500`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="modern-card p-6 mb-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-gray-800 mb-4">{editItem ? '✏️ Edit Medicine' : '➕ Add Medicine'}</h2>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Medicine Name *</label>
                <input value={form.medicineName} onChange={e => setForm(f => ({ ...f, medicineName: e.target.value }))} className={inputCls} placeholder="e.g. Paracetamol 500mg" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Generic Name</label>
                <input value={form.genericName} onChange={e => setForm(f => ({ ...f, genericName: e.target.value }))} className={inputCls} placeholder="e.g. Acetaminophen" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={inputCls}>
                  <option value="">Select category</option>
                  {['Antibiotic', 'Painkiller', 'Antidiabetic', 'Antihypertensive', 'Vitamin', 'Antacid', 'Antihistamine', 'Other'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Quantity</label>
                <input type="number" min="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} className={inputCls} />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Unit</label>
                <select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} className={inputCls}>
                  {['strips', 'bottles', 'vials', 'sachets', 'tubes', 'boxes'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Price (₹)</label>
                <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className={inputCls} placeholder="0" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">MRP (₹)</label>
                <input type="number" value={form.mrp} onChange={e => setForm(f => ({ ...f, mrp: e.target.value }))} className={inputCls} placeholder="0" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Manufacturer</label>
                <input value={form.manufacturer} onChange={e => setForm(f => ({ ...f, manufacturer: e.target.value }))} className={inputCls} placeholder="Company name" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Low Stock Alert (qty)</label>
                <input type="number" value={form.lowStockThreshold} onChange={e => setForm(f => ({ ...f, lowStockThreshold: Number(e.target.value) }))} className={inputCls} />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={saveItem} className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
                💾 {editItem ? 'Update' : 'Add Medicine'}
              </button>
              <button onClick={resetForm} className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        )}

        {/* Search */}
        <div className="mb-4">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Search medicines..."
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-400 bg-white" />
        </div>

        {/* Inventory Table */}
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-white/60 rounded-2xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-xl font-semibold">{search ? 'No medicines found' : 'No inventory yet'}</p>
            <p className="text-sm mt-2">Add medicines to start tracking your inventory</p>
          </div>
        ) : (
          <div className="modern-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    {['Medicine', 'Category', 'Quantity', 'Price', 'MRP', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-sm font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => {
                    const isLow = item.quantity <= item.lowStockThreshold;
                    const isOut = item.quantity === 0;
                    return (
                      <tr key={item._id} className={`border-b border-gray-50 hover:bg-green-50 transition-all ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-gray-800 text-sm">{item.medicineName}</p>
                          {item.genericName && <p className="text-xs text-gray-400">{item.genericName}</p>}
                          {item.manufacturer && <p className="text-xs text-gray-400">{item.manufacturer}</p>}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">{item.category || 'General'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold text-sm ${isOut ? 'text-red-600' : isLow ? 'text-orange-600' : 'text-green-600'}`}>
                            {item.quantity} {item.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-700">₹{item.price || 0}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">₹{item.mrp || 0}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isOut ? 'bg-red-100 text-red-700' : isLow ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                            {isOut ? '❌ Out of Stock' : isLow ? '⚠️ Low Stock' : '✅ In Stock'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => startEdit(item)} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-200">✏️ Edit</button>
                            <button onClick={() => deleteItem(item._id)} className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold hover:bg-red-200">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PharmacyInventory;
