import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import MedicalDisclaimer from '../components/MedicalDisclaimer';

const SPECIALTY_ICONS = {
  'General Physician': '🩺', 'Cardiologist': '❤️', 'Neurologist': '🧠',
  'Dermatologist': '🧴', 'Orthopedic': '🦴', 'Gynecologist': '👩‍⚕️',
  'Pulmonologist': '🫁', 'Gastroenterologist': '🫀', 'Pediatrician': '👶',
  'Psychiatrist': '🧘', 'default': '👨‍⚕️',
};

const AVATAR_GRADIENTS = [
  'from-blue-500 to-cyan-500', 'from-rose-500 to-pink-500',
  'from-orange-500 to-amber-500', 'from-green-500 to-emerald-500',
  'from-purple-500 to-violet-500', 'from-indigo-500 to-blue-500',
  'from-teal-500 to-cyan-500', 'from-fuchsia-500 to-pink-500',
  'from-yellow-500 to-orange-500', 'from-sky-500 to-blue-500',
];

const FEE_RANGES = [
  { label: 'All Fees', value: '' },
  { label: 'Under ₹500', value: '500' },
  { label: 'Under ₹800', value: '800' },
  { label: 'Under ₹1000', value: '1000' },
  { label: 'Under ₹1500', value: '1500' },
];

/* ── Star Rating ─────────────────────────────────────────────────────────── */
const StarRating = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`text-sm ${i <= full ? 'text-yellow-400' : i === full + 1 && half ? 'text-yellow-300' : 'text-gray-300'}`}>★</span>
      ))}
      <span className="text-xs text-gray-500 ml-1 font-semibold">{rating?.toFixed(1)}</span>
    </div>
  );
};

/* ── Booking Modal ───────────────────────────────────────────────────────── */
const BookingModal = ({ doctor, onClose, onSuccess }) => {
  const [step, setStep]     = useState(1); // 1=details, 2=payment, 3=success
  const [form, setForm]     = useState({ date: '', time: '', reason: '' });
  const [payment, setPayment] = useState({ method: 'upi', upiId: '', cardNumber: '', cardName: '', cardExpiry: '', cardCvv: '' });
  const [loading, setLoading] = useState(false);
  const [txnId, setTxnId]   = useState('');

  const submitBooking = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const generatedTxn = `TXN${Date.now()}`;
      setTxnId(generatedTxn);

      await axios.post('http://localhost:5000/api/doctors/appointments',
        {
          doctorId: doctor._id, doctorName: doctor.name,
          specialty: doctor.specialty, fee: doctor.fee,
          ...form,
          paymentMethod: payment.method,
          transactionId: generatedTxn
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStep(3);
    } catch { alert('\u274C Failed to book appointment. Please try again.'); }
    finally { setLoading(false); }
  };

  const gradient = doctor.avatarColor || 'from-blue-500 to-cyan-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">

        {/* Header */}
        <div className={`bg-gradient-to-r ${gradient} p-5 text-white`}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-bold shadow-lg flex-shrink-0">
              {doctor.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-base">Dr. {doctor.name}</h3>
              <p className="text-white/80 text-xs">{doctor.specialty} · ₹{doctor.fee}</p>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 text-sm font-bold">✕</button>
          </div>
          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-4">
            {['Details', 'Payment', 'Done'].map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-1.5 ${ step > i + 1 ? 'opacity-100' : step === i + 1 ? 'opacity-100' : 'opacity-40' }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${ step > i + 1 ? 'bg-white text-green-600' : step === i + 1 ? 'bg-white text-blue-600' : 'bg-white/30 text-white' }`}>
                    {step > i + 1 ? '✓' : i + 1}
                  </div>
                  <span className="text-white text-xs font-semibold">{s}</span>
                </div>
                {i < 2 && <div className={`flex-1 h-0.5 ${ step > i + 1 ? 'bg-white' : 'bg-white/30' }`} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="p-5">

          {/* ── STEP 1: Appointment Details ── */}
          {step === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">📅 Preferred Date</label>
                <input type="date" value={form.date} min={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">🕐 Preferred Time</label>
                <input type="time" value={form.time}
                  onChange={e => setForm({ ...form, time: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">📝 Reason for Visit</label>
                <textarea value={form.reason} rows={3} placeholder="Describe your symptoms..."
                  onChange={e => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none" />
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl border border-blue-100">
                <span className="text-sm text-gray-600 font-medium">Consultation Fee</span>
                <span className="font-bold text-blue-600 text-xl">₹{doctor.fee}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-200">Cancel</button>
                <button onClick={() => {
                  if (!form.date || !form.time || !form.reason) { alert('Please fill all fields'); return; }
                  setStep(2);
                }} className={`flex-1 py-3 bg-gradient-to-r ${gradient} text-white rounded-xl font-bold text-sm hover:opacity-90 shadow-lg`}>
                  Next: Payment →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: Payment ── */}
          {step === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-sm font-bold text-gray-700">💳 Choose Payment Method</p>

              {/* Method Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {[{ id: 'upi', icon: '📱', label: 'UPI' }, { id: 'card', icon: '💳', label: 'Card' }, { id: 'cod', icon: '💵', label: 'Pay Later' }].map(m => (
                  <button key={m.id} onClick={() => setPayment({ ...payment, method: m.id })}
                    className={`py-3 rounded-xl font-bold text-sm flex flex-col items-center gap-1 transition-all border-2 ${
                      payment.method === m.id
                        ? `border-blue-500 bg-blue-50 text-blue-700`
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                    }`}>
                    <span className="text-xl">{m.icon}</span>{m.label}
                  </button>
                ))}
              </div>

              {/* UPI */}
              {payment.method === 'upi' && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                    <p className="text-xs font-bold text-purple-700 mb-2">📱 UPI Payment</p>
                    <p className="text-xs text-purple-600">Pay to: <strong>medipredict@upi</strong></p>
                    <p className="text-xs text-purple-600 mt-1">Or enter your UPI ID below to pay</p>
                  </div>
                  <input placeholder="Enter UPI ID (e.g. name@upi)" value={payment.upiId}
                    onChange={e => setPayment({ ...payment, upiId: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-400" />
                </div>
              )}

              {/* Card */}
              {payment.method === 'card' && (
                <div className="space-y-3 animate-fadeIn">
                  <input placeholder="Card Number (16 digits)" maxLength={19} value={payment.cardNumber}
                    onChange={e => setPayment({ ...payment, cardNumber: e.target.value.replace(/\D/g,'').replace(/(\d{4})/g,'$1 ').trim() })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 font-mono" />
                  <input placeholder="Cardholder Name" value={payment.cardName}
                    onChange={e => setPayment({ ...payment, cardName: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="MM/YY" maxLength={5} value={payment.cardExpiry}
                      onChange={e => setPayment({ ...payment, cardExpiry: e.target.value })}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400" />
                    <input placeholder="CVV" maxLength={3} type="password" value={payment.cardCvv}
                      onChange={e => setPayment({ ...payment, cardCvv: e.target.value })}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400" />
                  </div>
                </div>
              )}

              {/* COD */}
              {payment.method === 'cod' && (
                <div className="p-4 bg-green-50 rounded-xl border border-green-200 animate-fadeIn">
                  <p className="text-sm font-bold text-green-700">💵 Pay at Consultation</p>
                  <p className="text-xs text-green-600 mt-1">Pay ₹{doctor.fee} directly to the doctor at the time of your appointment. No advance payment needed.</p>
                </div>
              )}

              {/* Amount Summary */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Consultation Fee</span>
                  <span className="font-semibold">₹{doctor.fee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Platform Fee</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-gray-200 pt-1 mt-1">
                  <span>Total</span>
                  <span className="text-blue-600">₹{doctor.fee}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-200">← Back</button>
                <button onClick={submitBooking} disabled={loading}
                  className={`flex-1 py-3 bg-gradient-to-r ${gradient} text-white rounded-xl font-bold text-sm hover:opacity-90 shadow-lg disabled:opacity-60`}>
                  {loading ? '⏳ Processing...' : payment.method === 'cod' ? '✅ Confirm Booking' : `💳 Pay ₹${doctor.fee}`}
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Success ── */}
          {step === 3 && (
            <div className="text-center py-4 animate-fadeIn">
              <div className="text-6xl mb-3">🎉</div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">Appointment Confirmed!</h3>
              <p className="text-gray-500 text-sm mb-4">Your appointment with Dr. {doctor.name} is booked.</p>
              <div className="p-4 bg-green-50 rounded-2xl border border-green-200 text-left space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Date</span>
                  <span className="font-semibold">{new Date(form.date).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Time</span>
                  <span className="font-semibold">{form.time}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Payment</span>
                  <span className="font-semibold text-green-600">
                    {payment.method === 'cod' ? '💵 Pay at Clinic' : `✅ ₹${doctor.fee} Paid`}
                  </span>
                </div>
                {payment.method !== 'cod' && (
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Transaction ID</span>
                    <span className="font-mono text-gray-600">{txnId}</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-blue-600 mb-4">📧 Confirmation sent to your email. Doctor will share video call link before appointment.</p>
              <button onClick={() => { onSuccess(`✅ Appointment booked with Dr. ${doctor.name}!`); onClose(); }}
                className={`w-full py-3 bg-gradient-to-r ${gradient} text-white rounded-xl font-bold text-sm hover:opacity-90 shadow-lg`}>
                Done ✓
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Doctor Card ─────────────────────────────────────────────────────────── */
const DoctorCard = ({ doctor, index, onBook }) => {
  const gradient = doctor.avatarColor || AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
  const icon = SPECIALTY_ICONS[doctor.specialty] || SPECIALTY_ICONS.default;

  return (
    <div className="modern-card overflow-hidden flex flex-col animate-fadeIn group hover:shadow-2xl transition-all duration-300">

      {/* Card Top Banner */}
      <div className={`bg-gradient-to-r ${gradient} p-4 relative`}>
        {/* Demo badge */}
        {doctor.isDemo && (
          <span className="absolute top-3 right-3 px-2 py-0.5 bg-white/25 text-white text-xs font-bold rounded-full backdrop-blur-sm">
            ✓ Verified
          </span>
        )}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold text-white shadow-lg border-2 border-white/30 flex-shrink-0">
            {doctor.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base leading-tight truncate">Dr. {doctor.name}</h3>
            <p className="text-white/85 text-sm font-medium mt-0.5">{icon} {doctor.specialty}</p>
            <StarRating rating={doctor.rating || 4.5} />
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col">

        {/* Availability + Consultations */}
        <div className="flex items-center justify-between mb-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${doctor.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {doctor.available ? '🟢 Available Today' : '🔴 Not Available'}
          </span>
          {doctor.consultations && (
            <span className="text-xs text-gray-400 font-medium">{doctor.consultations?.toLocaleString()}+ patients</span>
          )}
        </div>

        {/* Info rows */}
        <div className="space-y-2 mb-4 flex-1">
          {(doctor.hospital || doctor.location) && (
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <span className="mt-0.5 flex-shrink-0">🏥</span>
              <span className="truncate">{doctor.hospital || doctor.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>💼</span>
            <span>{doctor.experience} years experience</span>
          </div>
          {doctor.bio && (
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <span className="mt-0.5 flex-shrink-0">📋</span>
              <span className="line-clamp-2">{doctor.bio}</span>
            </div>
          )}
          {doctor.languages?.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-xs text-gray-400">🗣️</span>
              {doctor.languages.map(l => (
                <span key={l} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">{l}</span>
              ))}
            </div>
          )}
        </div>

        {/* Fee + Actions */}
        <div className="border-t border-gray-100 pt-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400 font-medium">Consultation Fee</p>
              <p className="text-xl font-bold text-gray-800">₹{doctor.fee}</p>
            </div>
            <div className="flex gap-2">
              <a href={`tel:${doctor.phone || '+911800001234'}`}
                className="w-9 h-9 flex items-center justify-center bg-green-100 text-green-600 rounded-xl hover:bg-green-200 transition-all text-base"
                title="Call">📞</a>
              <button
                onClick={() => alert(`🎥 Video Call with Dr. ${doctor.name}\n\nBook an appointment first to receive the video call link on your email.`)}
                className="w-9 h-9 flex items-center justify-center bg-purple-100 text-purple-600 rounded-xl hover:bg-purple-200 transition-all text-base"
                title="Video Call">🎥</button>
              <button
                onClick={() => alert(`💬 Chat with Dr. ${doctor.name}\n\nBook an appointment to unlock the chat feature.`)}
                className="w-9 h-9 flex items-center justify-center bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-all text-base"
                title="Chat">💬</button>
            </div>
          </div>

          <button
            onClick={() => onBook(doctor)}
            disabled={!doctor.available}
            className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all shadow-md
              ${doctor.available
                ? `bg-gradient-to-r ${gradient} text-white hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5`
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
            {doctor.available ? '📅 Book Appointment' : '⏳ Currently Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main Page ───────────────────────────────────────────────────────────── */
const DoctorRecommendation = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('All');
  const [filterFee, setFilterFee] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/doctors/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctors(res.data || []);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const handleSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 6000);
  };

  // All unique specialties from loaded doctors
  const specialties = ['All', ...new Set(doctors.map(d => d.specialty).filter(Boolean))].sort();

  // Client-side filter + sort (server already filtered if params passed, but we also do client-side for instant UX)
  const filtered = doctors
    .filter(d => {
      const q = search.toLowerCase();
      const matchSearch = !search ||
        d.name?.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q) ||
        d.hospital?.toLowerCase().includes(q) ||
        d.location?.toLowerCase().includes(q);
      const matchSpecialty = filterSpecialty === 'All' || d.specialty === filterSpecialty;
      const matchFee = !filterFee || d.fee <= Number(filterFee);
      return matchSearch && matchSpecialty && matchFee;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'fee_asc') return (a.fee || 0) - (b.fee || 0);
      if (sortBy === 'fee_desc') return (b.fee || 0) - (a.fee || 0);
      if (sortBy === 'experience') return (b.experience || 0) - (a.experience || 0);
      return 0;
    });

  const availableCount = filtered.filter(d => d.available).length;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">

        {/* ── Header ── */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="text-6xl mb-3">👨‍⚕️</div>
          <h1 className="text-4xl font-bold gradient-text">Find Doctors</h1>
          <p className="text-gray-500 mt-2">Book appointments with verified specialist doctors</p>
          <div className="flex items-center justify-center gap-4 mt-3 text-sm text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span>{availableCount} available now</span>
            <span>·</span>
            <span>{filtered.length} doctors found</span>
          </div>
        </div>

        {/* Professional Consultation Disclaimer */}
        <MedicalDisclaimer
          variant="info"
          title="Professional Consultation Recommended"
          message="The information provided by this system is preliminary. Always consult a certified doctor for proper diagnosis and treatment. Doctor profiles shown include demo entries for presentation purposes."
          dismissible={true}
        />

        {/* Success Toast */}
        {successMsg && (
          <div className="modern-card p-4 mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 animate-fadeIn">
            <p className="text-green-700 font-semibold text-center">{successMsg}</p>
          </div>
        )}

        {/* ── Filters Bar ── */}
        <div className="modern-card p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Search */}
            <div className="md:col-span-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input type="text" placeholder="Search name, specialty, city..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm transition-all" />
            </div>

            {/* Specialty */}
            <select value={filterSpecialty} onChange={e => setFilterSpecialty(e.target.value)}
              className="px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white transition-all">
              {specialties.map(s => <option key={s}>{s}</option>)}
            </select>

            {/* Fee Range */}
            <select value={filterFee} onChange={e => setFilterFee(e.target.value)}
              className="px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white transition-all">
              {FEE_RANGES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>

            {/* Sort */}
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className="px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm bg-white transition-all">
              <option value="rating">⭐ Sort by Rating</option>
              <option value="experience">💼 Sort by Experience</option>
              <option value="fee_asc">💰 Fee: Low to High</option>
              <option value="fee_desc">💰 Fee: High to Low</option>
            </select>
          </div>

          {/* Specialty Pills */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {['All', 'General Physician', 'Cardiologist', 'Dermatologist', 'Pediatrician', 'Orthopedic', 'Neurologist', 'Gynecologist', 'Pulmonologist', 'Psychiatrist'].map(s => (
              <button key={s} onClick={() => setFilterSpecialty(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0
                  ${filterSpecialty === s
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'}`}>
                {SPECIALTY_ICONS[s] || '🏥'} {s}
              </button>
            ))}
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Doctors', value: filtered.length, icon: '👨‍⚕️', color: 'blue' },
            { label: 'Available Now', value: availableCount, icon: '🟢', color: 'green' },
            { label: 'Specialties', value: new Set(filtered.map(d => d.specialty)).size, icon: '🏥', color: 'purple' },
            { label: 'Avg Rating', value: filtered.length ? (filtered.reduce((s, d) => s + (d.rating || 0), 0) / filtered.length).toFixed(1) : '—', icon: '⭐', color: 'yellow' },
          ].map(stat => (
            <div key={stat.label} className={`modern-card p-4 text-center border-t-4 border-${stat.color}-400`}>
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className={`text-2xl font-bold text-${stat.color}-600`}>{stat.value}</div>
              <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ── Doctor Grid ── */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="modern-card overflow-hidden animate-pulse">
                <div className="h-24 bg-gradient-to-r from-gray-200 to-gray-300"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-10 bg-gray-200 rounded-xl mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-7xl mb-4">🔍</div>
            <p className="text-xl font-semibold text-gray-600">No doctors found</p>
            <p className="text-sm mt-2">Try adjusting your search or filters</p>
            <button onClick={() => { setSearch(''); setFilterSpecialty('All'); setFilterFee(''); }}
              className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-all">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((doctor, i) => (
              <DoctorCard key={doctor._id} doctor={doctor} index={i} onBook={setBookingDoctor} />
            ))}
          </div>
        )}
      </div>

      {/* ── Booking Modal ── */}
      {bookingDoctor && (
        <BookingModal
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};

export default DoctorRecommendation;
