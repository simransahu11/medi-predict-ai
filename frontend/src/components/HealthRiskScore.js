import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { predictionAPI } from '../services/api';

const HealthRiskScore = () => {
  const { user } = useContext(AuthContext);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [haschronic, setHasChronic] = useState(false);

  useEffect(() => { calculateRisk(); }, []);

  const calculateRisk = async () => {
    setLoading(true);
    try {
      const histRes = await predictionAPI.getHistory();
      const predictions = histRes.data || [];
      const recentSymptoms = predictions.length > 0 ? predictions[0].symptoms || [] : [];

      const res = await axios.post('http://localhost:5001/health-risk', {
        age: user?.age || 25,
        symptoms: recentSymptoms,
        predictions_count: predictions.length,
        has_chronic: haschronic,
        abnormal_reports: 0
      });
      setScore(res.data);
    } catch (err) {
      setScore({ score: 20, level: 'Low Risk', color: 'green', advice: 'Keep maintaining healthy habits.' });
    } finally {
      setLoading(false);
    }
  };

  const getColor = (color) => {
    const map = { green: '#10b981', yellow: '#f59e0b', orange: '#f97316', red: '#ef4444' };
    return map[color] || '#10b981';
  };

  const getGradient = (color) => {
    const map = {
      green: 'from-green-400 to-emerald-500',
      yellow: 'from-yellow-400 to-amber-500',
      orange: 'from-orange-400 to-red-400',
      red: 'from-red-500 to-rose-600'
    };
    return map[color] || 'from-green-400 to-emerald-500';
  };

  if (loading) return (
    <div className="modern-card p-6 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
      <div className="h-32 bg-gray-200 rounded"></div>
    </div>
  );

  const circumference = 2 * Math.PI * 54;
  const strokeDash = ((score?.score || 0) / 100) * circumference;

  return (
    <div className="modern-card p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        🎯 Health Risk Score
      </h2>

      <div className="flex items-center gap-6">
        {/* Circular gauge */}
        <div className="relative flex-shrink-0">
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r="54" fill="none" stroke="#e5e7eb" strokeWidth="12" />
            <circle cx="65" cy="65" r="54" fill="none"
              stroke={getColor(score?.color)}
              strokeWidth="12"
              strokeDasharray={`${strokeDash} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(-90 65 65)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
            <text x="65" y="60" textAnchor="middle" className="font-bold" fontSize="24" fill={getColor(score?.color)} fontWeight="bold">
              {score?.score}
            </text>
            <text x="65" y="78" textAnchor="middle" fontSize="11" fill="#6b7280">out of 100</text>
          </svg>
        </div>

        <div className="flex-1">
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-bold mb-2 bg-gradient-to-r ${getGradient(score?.color)} text-white`}>
            {score?.level}
          </div>
          <p className="text-gray-600 text-sm">{score?.advice}</p>

          <div className="mt-3 flex items-center gap-2">
            <input type="checkbox" id="chronic" checked={haschronic}
              onChange={e => { setHasChronic(e.target.checked); }}
              className="w-4 h-4 accent-blue-500" />
            <label htmlFor="chronic" className="text-xs text-gray-600">I have a chronic condition</label>
          </div>
          <button onClick={calculateRisk}
            className="mt-2 text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-all font-semibold">
            🔄 Recalculate
          </button>
        </div>
      </div>

      {/* Risk levels legend */}
      <div className="grid grid-cols-4 gap-1 mt-4">
        {[
          { label: 'Healthy', color: 'bg-green-400', range: '0-24' },
          { label: 'Low', color: 'bg-yellow-400', range: '25-49' },
          { label: 'Moderate', color: 'bg-orange-400', range: '50-74' },
          { label: 'High', color: 'bg-red-500', range: '75+' }
        ].map(l => (
          <div key={l.label} className="text-center">
            <div className={`h-2 rounded-full ${l.color} mb-1`}></div>
            <p className="text-xs text-gray-500">{l.label}</p>
            <p className="text-xs text-gray-400">{l.range}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HealthRiskScore;
