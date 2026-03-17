import React, { useState } from 'react';

const EMERGENCY_SYMPTOMS = ['chest pain', 'breathlessness', 'difficulty breathing', 'severe dizziness', 'unconsciousness', 'high fever', 'paralysis', 'sudden weakness', 'severe headache', 'vomiting blood', 'heart palpitations'];

const HOSPITALS = [
  { name: 'AIIMS Delhi', phone: '011-26588500', distance: '2.3 km' },
  { name: 'Safdarjung Hospital', phone: '011-26707444', distance: '3.1 km' },
  { name: 'Ram Manohar Lohia Hospital', phone: '011-23404000', distance: '4.5 km' },
];

const SmartEmergency = ({ symptoms = [] }) => {
  const [showDetails, setShowDetails] = useState(false);

  const detectedEmergency = symptoms.filter(s =>
    EMERGENCY_SYMPTOMS.some(e => s.toLowerCase().includes(e) || e.includes(s.toLowerCase()))
  );

  const isEmergency = detectedEmergency.length > 0;

  if (!isEmergency) return null;

  return (
    <div className="animate-fadeIn">
      {/* Alert Banner */}
      <div className="bg-gradient-to-r from-red-500 to-rose-600 text-white p-5 rounded-2xl shadow-2xl mb-4 border-2 border-red-300">
        <div className="flex items-start gap-4">
          <div className="text-4xl animate-pulse">🚨</div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">⚠️ High Risk Symptoms Detected!</h2>
            <p className="text-red-100 text-sm mb-3">
              You reported: <strong>{detectedEmergency.join(', ')}</strong>
            </p>
            <p className="text-white font-semibold">Please consult a doctor immediately or call emergency services.</p>

            <div className="flex flex-wrap gap-2 mt-3">
              <a href="tel:102" className="flex items-center gap-2 bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-red-50 transition-all shadow-lg">
                📞 Ambulance: 102
              </a>
              <a href="tel:108" className="flex items-center gap-2 bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-red-50 transition-all shadow-lg">
                🚑 Emergency: 108
              </a>
              <button onClick={() => setShowDetails(!showDetails)}
                className="flex items-center gap-2 bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-red-800 transition-all">
                🏥 Nearby Hospitals
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Nearby Hospitals */}
      {showDetails && (
        <div className="modern-card p-5 border-2 border-red-200 animate-fadeIn">
          <h3 className="font-bold text-gray-800 mb-3">🏥 Nearby Hospitals</h3>
          <div className="space-y-3">
            {HOSPITALS.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
                <div>
                  <p className="font-semibold text-gray-800">{h.name}</p>
                  <p className="text-sm text-gray-500">📍 {h.distance} away</p>
                </div>
                <a href={`tel:${h.phone}`}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-all">
                  📞 Call
                </a>
              </div>
            ))}
          </div>
          <div className="mt-3 p-3 bg-yellow-50 rounded-xl border border-yellow-200">
            <p className="text-xs text-yellow-700 font-semibold">⚠️ Do not drive yourself. Call an ambulance or ask someone to take you to the hospital.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartEmergency;
