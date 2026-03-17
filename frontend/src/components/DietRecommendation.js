import React, { useState } from 'react';
import axios from 'axios';

const DietRecommendation = ({ disease }) => {
  const [diet, setDiet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customDisease, setCustomDisease] = useState(disease || '');

  const fetchDiet = async (d) => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5001/diet-recommendation', { disease: d || customDisease || 'default' });
      setDiet(res.data.recommendations);
    } catch {
      setDiet({
        eat: ['Fruits and vegetables', 'Whole grains', 'Lean proteins', 'Nuts', 'Water'],
        avoid: ['Junk food', 'Excess sugar', 'Alcohol', 'Processed foods'],
        exercise: ['30 min walk daily', 'Yoga', 'Stretching'],
        habits: ['Sleep 7-8 hours', 'Stay hydrated', 'Regular checkups']
      });
    } finally { setLoading(false); }
  };

  React.useEffect(() => { if (disease) fetchDiet(disease); }, [disease]);

  const sections = [
    { key: 'eat', icon: '🥗', label: 'Recommended Foods', bg: 'from-green-50 to-emerald-50', border: 'border-green-200', text: 'text-green-700' },
    { key: 'avoid', icon: '🚫', label: 'Foods to Avoid', bg: 'from-red-50 to-rose-50', border: 'border-red-200', text: 'text-red-700' },
    { key: 'exercise', icon: '🏃', label: 'Exercise', bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200', text: 'text-blue-700' },
    { key: 'habits', icon: '💡', label: 'Daily Habits', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', text: 'text-purple-700' }
  ];

  return (
    <div className="modern-card p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        🥦 AI Diet & Lifestyle Recommendations
      </h2>

      {!disease && (
        <div className="flex gap-2 mb-4">
          <input type="text" value={customDisease}
            onChange={e => setCustomDisease(e.target.value)}
            placeholder="Enter condition (e.g. Diabetes, Flu...)"
            className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm"
          />
          <button onClick={() => fetchDiet()} disabled={loading}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold text-sm hover:from-green-600 hover:to-emerald-600 disabled:opacity-50">
            {loading ? '⏳' : '🔍 Get Plan'}
          </button>
        </div>
      )}

      {!diet ? (
        <div className="text-center py-8 text-gray-400">
          <div className="text-5xl mb-3">🥗</div>
          <p>Enter a condition to get personalized diet plan</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3 animate-fadeIn">
          {sections.map(s => (
            <div key={s.key} className={`p-4 bg-gradient-to-br ${s.bg} rounded-xl border ${s.border}`}>
              <p className={`font-bold text-sm mb-2 ${s.text}`}>{s.icon} {s.label}</p>
              <ul className="space-y-1">
                {diet[s.key]?.map((item, i) => (
                  <li key={i} className={`text-xs ${s.text} flex items-start gap-1`}>
                    <span>•</span><span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DietRecommendation;
