import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authAPI } from '../services/api';

const roles = [
  { value: 'user', label: 'Patient', icon: '🧑‍⚕️', color: 'blue' },
  { value: 'doctor', label: 'Doctor', icon: '👨‍⚕️', color: 'cyan' },
  { value: 'lab', label: 'Lab', icon: '🔬', color: 'purple' },
  { value: 'pharmacy', label: 'Pharmacy', icon: '💊', color: 'green' },
];

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('user');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authAPI.login({ ...formData, role: selectedRole });
      const { token, ...userData } = response.data;

      if (userData.role !== selectedRole) {
        setError(`This account is registered as "${userData.role}", not "${selectedRole}". Please select the correct role.`);
        setLoading(false);
        return;
      }

      login(userData, token);
      if (userData.role === 'doctor') navigate('/doctor-dashboard');
      else if (userData.role === 'lab') navigate('/lab-dashboard');
      else if (userData.role === 'pharmacy') navigate('/pharmacy-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 transition-all bg-white";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="modern-card p-8">

          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🔐</div>
            <h2 className="text-3xl font-bold gradient-text">Welcome Back</h2>
            <p className="text-gray-500 mt-1">Login to MediPredict AI</p>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <p className="text-sm font-bold text-gray-600 mb-3 text-center">Login as:</p>
            <div className="grid grid-cols-4 gap-2">
              {roles.map(r => (
                <button key={r.value} type="button" onClick={() => setSelectedRole(r.value)}
                  className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                    selectedRole === r.value
                      ? 'border-blue-500 bg-blue-50 shadow-md scale-105'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}>
                  <span className="text-2xl">{r.icon}</span>
                  <span className="text-xs font-bold text-gray-700 mt-1">{r.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 text-center">
              <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
                Selected: {roles.find(r => r.value === selectedRole)?.icon} {roles.find(r => r.value === selectedRole)?.label}
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">📧 Email</label>
              <input type="email" className={inputClass} placeholder="Enter your email"
                value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">🔒 Password</label>
              <input type="password" className={inputClass} placeholder="Enter your password"
                value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg disabled:opacity-50">
              {loading ? '⏳ Logging in...' : `🚀 Login as ${roles.find(r => r.value === selectedRole)?.label}`}
            </button>
          </form>

          <p className="text-center mt-5 text-gray-600 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
