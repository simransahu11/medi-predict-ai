import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/health-records';
const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const HealthRecords = () => {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // Forms
  const [historyForm, setHistoryForm] = useState({ condition: '', diagnosedDate: '', notes: '' });
  const [allergyForm, setAllergyForm] = useState({ allergen: '', reaction: '', severity: 'mild' });
  const [diagnosisForm, setDiagnosisForm] = useState({ disease: '', doctor: '', date: '', notes: '' });
  const [basicForm, setBasicForm] = useState({ bloodGroup: '', height: '', weight: '', emergencyContact: { name: '', phone: '', relation: '' } });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadName, setUploadName] = useState('');

  useEffect(() => { fetchRecord(); }, []);

  const fetchRecord = async () => {
    try {
      const res = await axios.get(API, { headers: headers() });
      setRecord(res.data);
      setBasicForm({
        bloodGroup: res.data.bloodGroup || '',
        height: res.data.height || '',
        weight: res.data.weight || '',
        emergencyContact: res.data.emergencyContact || { name: '', phone: '', relation: '' }
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const saveBasic = async () => {
    setSaving(true);
    try {
      await axios.put(API, basicForm, { headers: headers() });
      showMsg('✅ Basic info saved!');
      fetchRecord();
    } catch { showMsg('❌ Failed to save'); }
    finally { setSaving(false); }
  };

  const addHistory = async () => {
    if (!historyForm.condition) return;
    try {
      await axios.post(`${API}/history`, historyForm, { headers: headers() });
      setHistoryForm({ condition: '', diagnosedDate: '', notes: '' });
      showMsg('✅ Medical history added!');
      fetchRecord();
    } catch { showMsg('❌ Failed'); }
  };

  const addAllergy = async () => {
    if (!allergyForm.allergen) return;
    try {
      await axios.post(`${API}/allergy`, allergyForm, { headers: headers() });
      setAllergyForm({ allergen: '', reaction: '', severity: 'mild' });
      showMsg('✅ Allergy added!');
      fetchRecord();
    } catch { showMsg('❌ Failed'); }
  };

  const addDiagnosis = async () => {
    if (!diagnosisForm.disease) return;
    try {
      await axios.post(`${API}/diagnosis`, diagnosisForm, { headers: headers() });
      setDiagnosisForm({ disease: '', doctor: '', date: '', notes: '' });
      showMsg('✅ Diagnosis added!');
      fetchRecord();
    } catch { showMsg('❌ Failed'); }
  };

  const uploadReport = async () => {
    if (!uploadFile) return;
    const fd = new FormData();
    fd.append('report', uploadFile);
    fd.append('name', uploadName || uploadFile.name);
    try {
      await axios.post(`${API}/upload-report`, fd, {
        headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'multipart/form-data' }
      });
      setUploadFile(null); setUploadName('');
      showMsg('✅ Report uploaded!');
      fetchRecord();
    } catch { showMsg('❌ Upload failed'); }
  };

  const deleteItem = async (endpoint, id) => {
    try {
      await axios.delete(`${API}/${endpoint}/${id}`, { headers: headers() });
      showMsg('🗑️ Deleted');
      fetchRecord();
    } catch { showMsg('❌ Failed'); }
  };

  const inputCls = "w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white";
  const tabs = ['overview', 'history', 'allergies', 'diagnoses', 'reports'];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl animate-pulse mb-4">📁</div><p className="text-gray-500">Loading health records...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="modern-card p-6 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl shadow-xl">📁</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Digital Health Records</h1>
              <p className="text-gray-500">Secure, centralized medical information</p>
            </div>
          </div>
        </div>

        {msg && <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-semibold text-sm animate-fadeIn">{msg}</div>}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm capitalize whitespace-nowrap transition-all ${activeTab === tab ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg' : 'bg-white/80 text-gray-600 hover:bg-blue-50'}`}>
              {tab === 'overview' ? '🏠 Overview' : tab === 'history' ? '📋 Medical History' : tab === 'allergies' ? '⚠️ Allergies' : tab === 'diagnoses' ? '🩺 Diagnoses' : '📄 Reports'}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { icon: '📋', label: 'Medical History', count: record?.medicalHistory?.length || 0, color: 'blue', tab: 'history' },
                { icon: '⚠️', label: 'Allergies', count: record?.allergies?.length || 0, color: 'red', tab: 'allergies' },
                { icon: '🩺', label: 'Diagnoses', count: record?.diagnoses?.length || 0, color: 'green', tab: 'diagnoses' },
                { icon: '📄', label: 'Reports', count: record?.reports?.length || 0, color: 'purple', tab: 'reports' },
              ].map(s => (
                <div key={s.label} onClick={() => setActiveTab(s.tab)}
                  className={`modern-card p-5 text-center cursor-pointer border-t-4 border-${s.color}-500 hover:scale-105 transition-all`}>
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className={`text-3xl font-bold text-${s.color}-600`}>{s.count}</div>
                  <div className="text-gray-600 text-sm">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Basic Info */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🧬 Basic Health Info</h2>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">🩸 Blood Group</label>
                  <select value={basicForm.bloodGroup} onChange={e => setBasicForm({ ...basicForm, bloodGroup: e.target.value })} className={inputCls}>
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">📏 Height (cm)</label>
                  <input type="number" value={basicForm.height} onChange={e => setBasicForm({ ...basicForm, height: e.target.value })} className={inputCls} placeholder="170" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">⚖️ Weight (kg)</label>
                  <input type="number" value={basicForm.weight} onChange={e => setBasicForm({ ...basicForm, weight: e.target.value })} className={inputCls} placeholder="70" />
                </div>
              </div>
              <h3 className="font-bold text-gray-700 mb-3">🆘 Emergency Contact</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Name</label>
                  <input value={basicForm.emergencyContact?.name || ''} onChange={e => setBasicForm({ ...basicForm, emergencyContact: { ...basicForm.emergencyContact, name: e.target.value } })} className={inputCls} placeholder="Contact name" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Phone</label>
                  <input value={basicForm.emergencyContact?.phone || ''} onChange={e => setBasicForm({ ...basicForm, emergencyContact: { ...basicForm.emergencyContact, phone: e.target.value } })} className={inputCls} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Relation</label>
                  <input value={basicForm.emergencyContact?.relation || ''} onChange={e => setBasicForm({ ...basicForm, emergencyContact: { ...basicForm.emergencyContact, relation: e.target.value } })} className={inputCls} placeholder="Spouse / Parent" />
                </div>
              </div>
              <button onClick={saveBasic} disabled={saving}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg disabled:opacity-50">
                {saving ? '⏳ Saving...' : '💾 Save Info'}
              </button>
            </div>

            {/* BMI */}
            {basicForm.height && basicForm.weight && (
              <div className="modern-card p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-3">📊 BMI Calculator</h2>
                {(() => {
                  const bmi = (basicForm.weight / ((basicForm.height / 100) ** 2)).toFixed(1);
                  const cat = bmi < 18.5 ? { label: 'Underweight', color: 'blue' } : bmi < 25 ? { label: 'Normal', color: 'green' } : bmi < 30 ? { label: 'Overweight', color: 'yellow' } : { label: 'Obese', color: 'red' };
                  return (
                    <div className="flex items-center gap-6">
                      <div className={`text-5xl font-bold text-${cat.color}-600`}>{bmi}</div>
                      <div>
                        <p className={`text-lg font-bold text-${cat.color}-600`}>{cat.label}</p>
                        <p className="text-gray-500 text-sm">Body Mass Index</p>
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div className={`h-full bg-gradient-to-r from-${cat.color}-400 to-${cat.color}-600 rounded-full transition-all`}
                          style={{ width: `${Math.min((bmi / 40) * 100, 100)}%` }} />
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* MEDICAL HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">➕ Add Medical History</h2>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Condition *</label>
                  <input value={historyForm.condition} onChange={e => setHistoryForm({ ...historyForm, condition: e.target.value })} className={inputCls} placeholder="e.g. Diabetes Type 2" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Diagnosed Date</label>
                  <input type="date" value={historyForm.diagnosedDate} onChange={e => setHistoryForm({ ...historyForm, diagnosedDate: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Notes</label>
                  <input value={historyForm.notes} onChange={e => setHistoryForm({ ...historyForm, notes: e.target.value })} className={inputCls} placeholder="Additional notes" />
                </div>
              </div>
              <button onClick={addHistory} className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg">
                ➕ Add History
              </button>
            </div>
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Medical History ({record?.medicalHistory?.length || 0})</h2>
              {!record?.medicalHistory?.length ? (
                <div className="text-center py-8 text-gray-400"><div className="text-4xl mb-2">📋</div><p>No medical history added yet</p></div>
              ) : (
                <div className="space-y-3">
                  {record.medicalHistory.map(h => (
                    <div key={h._id} className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-lg flex-shrink-0">🏥</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800">{h.condition}</p>
                        {h.diagnosedDate && <p className="text-sm text-gray-500">📅 {new Date(h.diagnosedDate).toLocaleDateString('en-IN')}</p>}
                        {h.notes && <p className="text-sm text-gray-500">{h.notes}</p>}
                      </div>
                      <button onClick={() => deleteItem('history', h._id)} className="text-red-400 hover:text-red-600 text-lg">🗑️</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ALLERGIES */}
        {activeTab === 'allergies' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">➕ Add Allergy</h2>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Allergen *</label>
                  <input value={allergyForm.allergen} onChange={e => setAllergyForm({ ...allergyForm, allergen: e.target.value })} className={inputCls} placeholder="e.g. Penicillin, Peanuts" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Reaction</label>
                  <input value={allergyForm.reaction} onChange={e => setAllergyForm({ ...allergyForm, reaction: e.target.value })} className={inputCls} placeholder="e.g. Rash, Swelling" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Severity</label>
                  <select value={allergyForm.severity} onChange={e => setAllergyForm({ ...allergyForm, severity: e.target.value })} className={inputCls}>
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </div>
              </div>
              <button onClick={addAllergy} className="px-6 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-bold hover:from-red-600 hover:to-orange-600 transition-all shadow-lg">
                ➕ Add Allergy
              </button>
            </div>
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">⚠️ Allergies ({record?.allergies?.length || 0})</h2>
              {!record?.allergies?.length ? (
                <div className="text-center py-8 text-gray-400"><div className="text-4xl mb-2">⚠️</div><p>No allergies recorded</p></div>
              ) : (
                <div className="grid md:grid-cols-2 gap-3">
                  {record.allergies.map(a => (
                    <div key={a._id} className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
                      <div className="text-2xl">⚠️</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800">{a.allergen}</p>
                        {a.reaction && <p className="text-sm text-gray-500">Reaction: {a.reaction}</p>}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${a.severity === 'severe' ? 'bg-red-100 text-red-700' : a.severity === 'moderate' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {a.severity?.toUpperCase()}
                        </span>
                      </div>
                      <button onClick={() => deleteItem('allergy', a._id)} className="text-red-400 hover:text-red-600">🗑️</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* DIAGNOSES */}
        {activeTab === 'diagnoses' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">➕ Add Diagnosis</h2>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Disease *</label>
                  <input value={diagnosisForm.disease} onChange={e => setDiagnosisForm({ ...diagnosisForm, disease: e.target.value })} className={inputCls} placeholder="e.g. Hypertension" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Doctor Name</label>
                  <input value={diagnosisForm.doctor} onChange={e => setDiagnosisForm({ ...diagnosisForm, doctor: e.target.value })} className={inputCls} placeholder="Dr. Name" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Date</label>
                  <input type="date" value={diagnosisForm.date} onChange={e => setDiagnosisForm({ ...diagnosisForm, date: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Notes</label>
                  <input value={diagnosisForm.notes} onChange={e => setDiagnosisForm({ ...diagnosisForm, notes: e.target.value })} className={inputCls} placeholder="Treatment notes" />
                </div>
              </div>
              <button onClick={addDiagnosis} className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg">
                ➕ Add Diagnosis
              </button>
            </div>
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🩺 Previous Diagnoses ({record?.diagnoses?.length || 0})</h2>
              {!record?.diagnoses?.length ? (
                <div className="text-center py-8 text-gray-400"><div className="text-4xl mb-2">🩺</div><p>No diagnoses recorded</p></div>
              ) : (
                <div className="space-y-3">
                  {record.diagnoses.map(d => (
                    <div key={d._id} className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white text-lg flex-shrink-0">🩺</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800">{d.disease}</p>
                        {d.doctor && <p className="text-sm text-gray-500">👨⚕️ {d.doctor}</p>}
                        {d.date && <p className="text-sm text-gray-500">📅 {new Date(d.date).toLocaleDateString('en-IN')}</p>}
                        {d.notes && <p className="text-sm text-gray-500">{d.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📤 Upload Lab Report / Prescription</h2>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Report Name</label>
                  <input value={uploadName} onChange={e => setUploadName(e.target.value)} className={inputCls} placeholder="e.g. Blood Test Report" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Select File (PDF/Image)</label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setUploadFile(e.target.files[0])}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                </div>
              </div>
              <button onClick={uploadReport} disabled={!uploadFile}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-violet-600 transition-all shadow-lg disabled:opacity-50">
                📤 Upload Report
              </button>
            </div>
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📄 Uploaded Reports ({record?.reports?.length || 0})</h2>
              {!record?.reports?.length ? (
                <div className="text-center py-8 text-gray-400"><div className="text-4xl mb-2">📄</div><p>No reports uploaded yet</p></div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {record.reports.map(r => (
                    <div key={r._id} className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-100">
                      <div className="text-3xl">{r.fileType?.includes('pdf') ? '📕' : '🖼️'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 truncate">{r.name}</p>
                        <p className="text-xs text-gray-400">{new Date(r.uploadedAt).toLocaleDateString('en-IN')}</p>
                      </div>
                      <a href={`http://localhost:5000${r.fileUrl}`} target="_blank" rel="noreferrer"
                        className="px-3 py-1 bg-purple-500 text-white rounded-lg text-xs font-bold hover:bg-purple-600">
                        View
                      </a>
                      <button onClick={() => deleteItem('report', r._id)} className="text-red-400 hover:text-red-600">🗑️</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthRecords;
