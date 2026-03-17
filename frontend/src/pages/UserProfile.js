import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const UserProfile = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState({});
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fatherName: '', dateOfBirth: '', bloodGroup: '',
    phone: '', whatsapp: '',
    address: { street: '', city: '', state: '', pincode: '' },
    emergencyContact: { name: '', relation: '', phone: '' }
  });

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setFormData({
        fatherName: res.data.fatherName || '',
        dateOfBirth: res.data.dateOfBirth ? res.data.dateOfBirth.split('T')[0] : '',
        bloodGroup: res.data.bloodGroup || '',
        phone: res.data.phone || '',
        whatsapp: res.data.whatsapp || '',
        address: res.data.address || { street: '', city: '', state: '', pincode: '' },
        emergencyContact: res.data.emergencyContact || { name: '', relation: '', phone: '' }
      });
    } catch (err) { console.error(err); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditing(false);
      fetchProfile();
    } catch (err) { alert('Failed to update profile'); }
  };

  if (!user) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-xl text-gray-500">Please login to view profile.</p>
    </div>
  );

  const InfoCard = ({ icon, label, value, color = 'blue' }) => (
    <div className={`p-4 bg-gradient-to-r from-${color}-50 to-${color}-100 rounded-xl border border-${color}-200`}>
      <p className="text-xs text-gray-500 mb-1">{icon} {label}</p>
      <p className="font-bold text-gray-800 text-base">{value || <span className="text-gray-400 font-normal italic">Not provided</span>}</p>
    </div>
  );

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="modern-card p-8 mb-6 flex flex-col md:flex-row items-center gap-6">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-500 via-cyan-500 to-emerald-500 flex items-center justify-center text-5xl font-bold text-white shadow-2xl flex-shrink-0">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>
            <p className="text-gray-500 mt-1">📧 {user.email}</p>
            <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
              {user.age && <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">🎂 {user.age} years</span>}
              {user.gender && <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold capitalize">⚧ {user.gender}</span>}
              {profile.bloodGroup && <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">🩸 {profile.bloodGroup}</span>}
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">✅ Active</span>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-2 rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
          >
            {editing ? '✕ Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="modern-card p-8 space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">✏️ Edit Additional Info</h2>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "Father's Name", key: 'fatherName', type: 'text' },
                { label: 'Date of Birth', key: 'dateOfBirth', type: 'date' },
                { label: 'Phone', key: 'phone', type: 'tel' },
                { label: 'WhatsApp', key: 'whatsapp', type: 'tel' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">{label}</label>
                  <input type={type} value={formData[key]}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Blood Group</label>
                <select value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
                >
                  <option value="">Select</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
                </select>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-700 mb-3">📍 Address</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {['street','city','state','pincode'].map(field => (
                  <div key={field}>
                    <label className="block text-sm font-semibold text-gray-600 mb-1 capitalize">{field}</label>
                    <input type="text" value={formData.address[field]}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, [field]: e.target.value } })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-700 mb-3">🆘 Emergency Contact</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {['name','relation','phone'].map(field => (
                  <div key={field}>
                    <label className="block text-sm font-semibold text-gray-600 mb-1 capitalize">{field}</label>
                    <input type="text" value={formData.emergencyContact[field]}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, [field]: e.target.value } })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button type="submit"
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg"
            >
              ✅ Save Changes
            </button>
          </form>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Account Info from Signup */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">🪪 Account Information</h2>
              <div className="space-y-3">
                <InfoCard icon="👤" label="Full Name" value={user.name} color="blue" />
                <InfoCard icon="📧" label="Email" value={user.email} color="cyan" />
                <InfoCard icon="🎂" label="Age" value={user.age ? `${user.age} years` : null} color="purple" />
                <InfoCard icon="⚧" label="Gender" value={user.gender} color="pink" />
              </div>
            </div>

            {/* Additional Info */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">📋 Additional Details</h2>
              <div className="space-y-3">
                <InfoCard icon="👨" label="Father's Name" value={profile.fatherName} color="orange" />
                <InfoCard icon="📅" label="Date of Birth" value={profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('en-IN') : null} color="yellow" />
                <InfoCard icon="🩸" label="Blood Group" value={profile.bloodGroup} color="red" />
                <InfoCard icon="📱" label="Phone" value={profile.phone} color="teal" />
                <InfoCard icon="💬" label="WhatsApp" value={profile.whatsapp} color="green" />
              </div>
            </div>

            {/* Address */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📍 Address</h2>
              {profile.address?.city ? (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl space-y-1">
                  {profile.address.street && <p className="text-gray-700">🏠 {profile.address.street}</p>}
                  {profile.address.city && <p className="text-gray-700">🏙️ {profile.address.city}, {profile.address.state}</p>}
                  {profile.address.pincode && <p className="text-gray-700">📮 {profile.address.pincode}</p>}
                </div>
              ) : (
                <p className="text-gray-400 italic">No address added. Click Edit Profile to add.</p>
              )}
            </div>

            {/* Emergency Contact */}
            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🆘 Emergency Contact</h2>
              {profile.emergencyContact?.name ? (
                <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl space-y-2">
                  <p className="font-bold text-gray-800 text-lg">{profile.emergencyContact.name}</p>
                  <p className="text-gray-600">👨‍👩‍👧 {profile.emergencyContact.relation}</p>
                  <p className="text-gray-600">📞 {profile.emergencyContact.phone}</p>
                </div>
              ) : (
                <p className="text-gray-400 italic">No emergency contact added. Click Edit Profile to add.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
