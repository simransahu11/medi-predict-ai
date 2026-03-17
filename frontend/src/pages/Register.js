import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authAPI } from '../services/api';

const roles = [
  { value: 'user', label: 'Patient', icon: '🧑‍⚕️', desc: 'Book appointments, check symptoms' },
  { value: 'doctor', label: 'Doctor', icon: '👨‍⚕️', desc: 'Manage appointments & patients' },
  { value: 'lab', label: 'Lab', icon: '🔬', desc: 'Manage lab test bookings' },
  { value: 'pharmacy', label: 'Pharmacy', icon: '💊', desc: 'Manage medicine orders' },
];

const Register = () => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('user');
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', gender: '',
    specialty: '', experience: '', fee: '', hospital: '',
    labName: '', labAddress: '', labCity: '',
    pharmacyName: '', pharmacyAddress: '', pharmacyCity: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const set = (key, val) => setFormData(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const response = await authAPI.register({ ...formData, role });
      const { token, ...userData } = response.data;
      login(userData, token);
      if (role === 'doctor') navigate('/doctor-dashboard');
      else if (role === 'lab') navigate('/lab-dashboard');
      else if (role === 'pharmacy') navigate('/pharmacy-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const inputClass = "w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 transition-all";

  return (
    <div className="min-h-screen py-8 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg">
        <div className="modern-card p-8">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🏥</div>
            <h2 className="text-3xl font-bold gradient-text">Create Account</h2>
            <p className="text-gray-500 mt-1">Join MediPredict AI</p>
          </div>

          {error && <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}

          {/* Step 1: Role Selection */}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4 text-center">Who are you registering as?</h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {roles.map(r => (
                  <button key={r.value} type="button" onClick={() => setRole(r.value)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${role === r.value ? 'border-blue-500 bg-blue-50 shadow-lg' : 'border-gray-200 hover:border-blue-300'}`}>
                    <div className="text-3xl mb-1">{r.icon}</div>
                    <div className="font-bold text-gray-800">{r.label}</div>
                    <div className="text-xs text-gray-500">{r.desc}</div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(2)}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg">
                Continue as {roles.find(r => r.value === role)?.label} →
              </button>
            </div>
          )}

          {/* Step 2: Form */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <button type="button" onClick={() => setStep(1)} className="text-blue-500 hover:text-blue-700 font-semibold text-sm">← Back</button>
                <span className="text-sm text-gray-500">Registering as <strong>{roles.find(r => r.value === role)?.icon} {roles.find(r => r.value === role)?.label}</strong></span>
              </div>

              {/* Common Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Full Name *</label>
                  <input type="text" className={inputClass} placeholder="Enter full name" value={formData.name} onChange={e => set('name', e.target.value)} required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Email *</label>
                  <input type="email" className={inputClass} placeholder="Enter email" value={formData.email} onChange={e => set('email', e.target.value)} required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Password *</label>
                  <input type="password" className={inputClass} placeholder="Min 6 characters" value={formData.password} onChange={e => set('password', e.target.value)} required minLength="6" />
                </div>

                {/* User/Doctor fields */}
                {(role === 'user' || role === 'doctor') && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Age</label>
                      <input type="number" className={inputClass} placeholder="Age" value={formData.age} onChange={e => set('age', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Gender</label>
                      <select className={inputClass} value={formData.gender} onChange={e => set('gender', e.target.value)}>
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </>
                )}

                {/* Doctor specific */}
                {role === 'doctor' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Specialty *</label>
                      <select className={inputClass} value={formData.specialty} onChange={e => set('specialty', e.target.value)} required>
                        <option value="">Select Specialty</option>
                        {['General Physician','Cardiologist','Neurologist','Pulmonologist','Gastroenterologist','Dermatologist','Orthopedic','Pediatrician','Gynecologist','Psychiatrist'].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Experience (years)</label>
                      <input type="number" className={inputClass} placeholder="Years" value={formData.experience} onChange={e => set('experience', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Consultation Fee (₹)</label>
                      <input type="number" className={inputClass} placeholder="Fee" value={formData.fee} onChange={e => set('fee', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Hospital/Clinic</label>
                      <input type="text" className={inputClass} placeholder="Hospital name" value={formData.hospital} onChange={e => set('hospital', e.target.value)} />
                    </div>
                  </>
                )}

                {/* Lab specific */}
                {role === 'lab' && (
                  <>
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Lab Name *</label>
                      <input type="text" className={inputClass} placeholder="Lab name" value={formData.labName} onChange={e => set('labName', e.target.value)} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">City *</label>
                      <input type="text" className={inputClass} placeholder="City" value={formData.labCity} onChange={e => set('labCity', e.target.value)} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Address</label>
                      <input type="text" className={inputClass} placeholder="Address" value={formData.labAddress} onChange={e => set('labAddress', e.target.value)} />
                    </div>
                  </>
                )}

                {/* Pharmacy specific */}
                {role === 'pharmacy' && (
                  <>
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Pharmacy Name *</label>
                      <input type="text" className={inputClass} placeholder="Pharmacy name" value={formData.pharmacyName} onChange={e => set('pharmacyName', e.target.value)} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">City *</label>
                      <input type="text" className={inputClass} placeholder="City" value={formData.pharmacyCity} onChange={e => set('pharmacyCity', e.target.value)} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Address</label>
                      <input type="text" className={inputClass} placeholder="Address" value={formData.pharmacyAddress} onChange={e => set('pharmacyAddress', e.target.value)} />
                    </div>
                  </>
                )}
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg disabled:opacity-50 mt-2">
                {loading ? '⏳ Creating Account...' : '✅ Create Account'}
              </button>
            </form>
          )}

          <p className="text-center mt-4 text-gray-600 text-sm">
            Already have an account? <Link to="/login" className="text-blue-600 font-bold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
