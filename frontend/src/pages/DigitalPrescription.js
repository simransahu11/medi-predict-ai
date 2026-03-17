import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const API = 'http://localhost:5000/api';
const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const DigitalPrescription = () => {
  const { user } = useContext(AuthContext);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [msg, setMsg] = useState('');
  const printRef = useRef();

  const [form, setForm] = useState({
    patientId: '', appointmentId: '', diagnosis: '', notes: '',
    medicines: [{ name: '', dosage: '', duration: '', instructions: '' }]
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const endpoint = user?.role === 'doctor' ? '/prescriptions/doctor' : '/prescriptions/my';
      const [rxRes, aptRes] = await Promise.all([
        axios.get(`${API}${endpoint}`, { headers: headers() }),
        user?.role === 'doctor'
          ? axios.get(`${API}/doctors/my-appointments`, { headers: headers() })
          : Promise.resolve({ data: [] })
      ]);
      setPrescriptions(rxRes.data);
      setAppointments(aptRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const addMedicine = () => setForm(f => ({ ...f, medicines: [...f.medicines, { name: '', dosage: '', duration: '', instructions: '' }] }));
  const removeMedicine = (i) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, idx) => idx !== i) }));
  const updateMedicine = (i, field, val) => setForm(f => {
    const meds = [...f.medicines];
    meds[i] = { ...meds[i], [field]: val };
    return { ...f, medicines: meds };
  });

  const createPrescription = async () => {
    if (!form.patientId || !form.diagnosis) return showMsg('❌ Patient and diagnosis required');
    try {
      await axios.post(`${API}/prescriptions`, form, { headers: headers() });
      showMsg('✅ Prescription created!');
      setShowCreate(false);
      setForm({ patientId: '', appointmentId: '', diagnosis: '', notes: '', medicines: [{ name: '', dosage: '', duration: '', instructions: '' }] });
      fetchData();
    } catch { showMsg('❌ Failed to create'); }
  };

  const downloadPDF = async (rx) => {
    setSelected(rx);
    setTimeout(async () => {
      if (!printRef.current) return;
      const canvas = await html2canvas(printRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, w, h);
      pdf.save(`Prescription_${rx._id?.slice(-6)}.pdf`);
    }, 300);
  };

  const inputCls = "w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white";

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl animate-pulse mb-4">📋</div><p className="text-gray-500">Loading prescriptions...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="modern-card p-6 mb-6 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-3xl shadow-xl">📋</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Digital Prescriptions</h1>
              <p className="text-gray-500">{user?.role === 'doctor' ? 'Manage patient prescriptions' : 'View your prescriptions'}</p>
            </div>
          </div>
          {user?.role === 'doctor' && (
            <button onClick={() => setShowCreate(!showCreate)}
              className="px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
              ➕ New Prescription
            </button>
          )}
        </div>

        {msg && <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-semibold text-sm">{msg}</div>}

        {/* Create Form (Doctor only) */}
        {showCreate && user?.role === 'doctor' && (
          <div className="modern-card p-6 mb-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-gray-800 mb-4">✍️ Create Prescription</h2>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Patient (from Appointments)</label>
                <select value={form.appointmentId} onChange={e => {
                  const apt = appointments.find(a => a._id === e.target.value);
                  setForm(f => ({ ...f, appointmentId: e.target.value, patientId: apt?.userId || '' }));
                }} className={inputCls}>
                  <option value="">Select appointment</option>
                  {appointments.map(a => (
                    <option key={a._id} value={a._id}>{a.patientName} — {new Date(a.date).toLocaleDateString('en-IN')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Diagnosis *</label>
                <input value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} className={inputCls} placeholder="e.g. Viral Fever" />
              </div>
            </div>

            <h3 className="font-bold text-gray-700 mb-3">💊 Medicines</h3>
            {form.medicines.map((med, i) => (
              <div key={i} className="grid grid-cols-4 gap-3 mb-3 p-3 bg-green-50 rounded-xl border border-green-100">
                <input value={med.name} onChange={e => updateMedicine(i, 'name', e.target.value)} className={inputCls} placeholder="Medicine name" />
                <input value={med.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} className={inputCls} placeholder="Dosage (e.g. 500mg)" />
                <input value={med.duration} onChange={e => updateMedicine(i, 'duration', e.target.value)} className={inputCls} placeholder="Duration (e.g. 5 days)" />
                <div className="flex gap-2">
                  <input value={med.instructions} onChange={e => updateMedicine(i, 'instructions', e.target.value)} className={inputCls} placeholder="Instructions" />
                  {i > 0 && <button onClick={() => removeMedicine(i)} className="text-red-500 hover:text-red-700 font-bold px-2">✕</button>}
                </div>
              </div>
            ))}
            <button onClick={addMedicine} className="text-green-600 font-semibold text-sm hover:underline mb-4">+ Add Medicine</button>

            <div className="mb-4">
              <label className="text-sm font-semibold text-gray-600 block mb-1">Additional Notes</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={`${inputCls} h-20 resize-none`} placeholder="Rest, diet, follow-up instructions..." />
            </div>
            <div className="flex gap-3">
              <button onClick={createPrescription} className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
                💾 Save Prescription
              </button>
              <button onClick={() => setShowCreate(false)} className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-all">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Prescriptions List */}
        {prescriptions.length === 0 ? (
          <div className="modern-card p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-xl font-semibold">No prescriptions yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map(rx => (
              <div key={rx._id} className="modern-card p-6 animate-fadeIn">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-lg font-bold text-gray-800">
                        {user?.role === 'doctor' ? `👤 ${rx.patientId?.name || 'Patient'}` : `👨⚕️ Dr. ${rx.doctorId?.name || 'Doctor'}`}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${rx.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {rx.status?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-blue-700 font-semibold mb-1">🩺 {rx.diagnosis}</p>
                    {rx.doctorId?.specialty && <p className="text-gray-500 text-sm">Specialty: {rx.doctorId.specialty}</p>}
                    <p className="text-gray-400 text-xs mt-1">📅 {new Date(rx.createdAt).toLocaleDateString('en-IN')}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {rx.medicines?.map((m, i) => (
                        <span key={i} className="px-3 py-1 bg-green-50 border border-green-200 rounded-full text-xs font-semibold text-green-700">
                          💊 {m.name} {m.dosage && `• ${m.dosage}`}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => downloadPDF(rx)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold text-sm hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg flex-shrink-0">
                    📥 Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Hidden PDF template */}
        {selected && (
          <div ref={printRef} style={{ position: 'fixed', left: '-9999px', top: 0, width: '794px', background: 'white', padding: '40px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ borderBottom: '3px solid #0ea5e9', paddingBottom: '20px', marginBottom: '20px' }}>
              <h1 style={{ color: '#0ea5e9', fontSize: '28px', margin: 0 }}>🏥 MediPredict AI</h1>
              <p style={{ color: '#666', margin: '4px 0 0' }}>Digital Prescription</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <p style={{ color: '#666', fontSize: '12px' }}>PATIENT</p>
                <p style={{ fontWeight: 'bold', fontSize: '16px' }}>{selected.patientId?.name || 'Patient'}</p>
                <p style={{ color: '#666', fontSize: '13px' }}>Age: {selected.patientId?.age || 'N/A'} | Gender: {selected.patientId?.gender || 'N/A'}</p>
              </div>
              <div>
                <p style={{ color: '#666', fontSize: '12px' }}>DOCTOR</p>
                <p style={{ fontWeight: 'bold', fontSize: '16px' }}>Dr. {selected.doctorId?.name || 'Doctor'}</p>
                <p style={{ color: '#666', fontSize: '13px' }}>{selected.doctorId?.specialty || ''} | {selected.doctorId?.hospital || ''}</p>
              </div>
            </div>
            <div style={{ background: '#f0fdf4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <p style={{ color: '#666', fontSize: '12px', margin: '0 0 4px' }}>DIAGNOSIS</p>
              <p style={{ fontWeight: 'bold', fontSize: '16px', margin: 0 }}>{selected.diagnosis}</p>
            </div>
            <h3 style={{ color: '#0ea5e9', marginBottom: '12px' }}>Rx — Medicines</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
              <thead>
                <tr style={{ background: '#0ea5e9', color: 'white' }}>
                  {['Medicine', 'Dosage', 'Duration', 'Instructions'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '13px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selected.medicines?.map((m, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#f9fafb' : 'white' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 'bold', fontSize: '13px' }}>{m.name}</td>
                    <td style={{ padding: '8px 12px', fontSize: '13px' }}>{m.dosage}</td>
                    <td style={{ padding: '8px 12px', fontSize: '13px' }}>{m.duration}</td>
                    <td style={{ padding: '8px 12px', fontSize: '13px' }}>{m.instructions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {selected.notes && (
              <div style={{ background: '#fef9c3', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
                <p style={{ fontWeight: 'bold', margin: '0 0 4px' }}>📝 Notes:</p>
                <p style={{ margin: 0, fontSize: '13px' }}>{selected.notes}</p>
              </div>
            )}
            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#9ca3af' }}>
              <span>Date: {new Date(selected.createdAt).toLocaleDateString('en-IN')}</span>
              <span>MediPredict AI — Digital Health Platform</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DigitalPrescription;
