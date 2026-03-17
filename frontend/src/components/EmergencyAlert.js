import React from 'react';

const EmergencyAlert = ({ riskScore, disease, symptoms }) => {
  const isHighRisk = riskScore >= 70;
  const isCritical = riskScore >= 85;

  if (!isHighRisk) return null;

  const emergencyContacts = [
    { name: 'Ambulance', number: '108', icon: '🚑' },
    { name: 'Emergency', number: '112', icon: '🆘' },
    { name: 'Medical Helpline', number: '104', icon: '☎️' }
  ];

  return (
    <div className={`modern-card p-6 mb-6 animate-fadeIn border-l-4 ${
      isCritical ? 'border-red-600 bg-gradient-to-r from-red-50 to-orange-50' : 'border-orange-500 bg-gradient-to-r from-orange-50 to-yellow-50'
    }`}>
      <div className="flex items-start gap-4">
        <div className={`text-5xl ${isCritical ? 'animate-pulse-slow' : ''}`}>
          {isCritical ? '🚨' : '⚠️'}
        </div>
        <div className="flex-1">
          <h2 className={`text-2xl font-bold mb-2 ${isCritical ? 'text-red-700' : 'text-orange-700'}`}>
            {isCritical ? '🚨 CRITICAL ALERT' : '⚠️ HIGH RISK WARNING'}
          </h2>
          <p className="text-gray-700 mb-4">
            {isCritical 
              ? 'Your symptoms indicate a potentially serious condition. Immediate medical attention is strongly recommended.'
              : 'Your symptoms suggest a condition that requires medical consultation. Please consult a doctor soon.'}
          </p>

          <div className="bg-white p-4 rounded-lg mb-4">
            <p className="font-semibold text-gray-800 mb-2">Detected Condition:</p>
            <p className="text-lg font-bold text-red-600">{disease}</p>
            <p className="text-sm text-gray-600 mt-2">Risk Score: {riskScore}%</p>
          </div>

          <div className="mb-4">
            <p className="font-semibold text-gray-800 mb-2">⚡ Immediate Actions:</p>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span className="text-gray-700">Contact a healthcare professional immediately</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span className="text-gray-700">Visit the nearest hospital or clinic</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span className="text-gray-700">Do not ignore these symptoms</span>
              </li>
              {isCritical && (
                <li className="flex items-center gap-2">
                  <span className="text-red-500">⚠</span>
                  <span className="text-gray-700 font-semibold">Call emergency services if symptoms worsen</span>
                </li>
              )}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {emergencyContacts.map((contact, idx) => (
              <a
                key={idx}
                href={`tel:${contact.number}`}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white p-3 rounded-lg text-center hover:from-red-600 hover:to-red-700 transition-all shadow-lg"
              >
                <div className="text-2xl mb-1">{contact.icon}</div>
                <div className="font-semibold text-sm">{contact.name}</div>
                <div className="font-bold">{contact.number}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAlert;
