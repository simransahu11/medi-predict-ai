import React, { useState } from 'react';
import axios from 'axios';

const ReportAnalyzer = () => {
  const [reportText, setReportText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputMode, setInputMode] = useState('text'); // text or paste

  const sampleReport = `Patient: John Doe
Date: 2024-01-15

Blood Test Results:
Hemoglobin: 10.2 g/dL
Blood Sugar: 145 mg/dL
Cholesterol: 220 mg/dL
Triglycerides: 180 mg/dL
WBC: 11500 cells/mcL
RBC: 4.5 million/mcL
Platelets: 250000 /mcL
Creatinine: 1.4 mg/dL
SGPT: 65 U/L
SGOT: 45 U/L`;

  const analyzeReport = async () => {
    if (!reportText.trim()) return alert('Please enter report text');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5001/analyze-report', { text: reportText });
      setResults(res.data);
    } catch (err) {
      alert('Analysis failed. Make sure ML server is running.');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    High: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', badge: 'bg-red-100 text-red-700', icon: '⬆️' },
    Low: { bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700', icon: '⬇️' },
    Normal: { bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-700', badge: 'bg-green-100 text-green-700', icon: '✅' }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8 animate-fadeIn">
          <div className="text-6xl mb-3">🔬</div>
          <h1 className="text-4xl font-bold gradient-text">AI Medical Report Analyzer</h1>
          <p className="text-gray-500 mt-2">Paste your blood test report and get instant AI analysis</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="modern-card p-6">
            <div className="flex gap-2 mb-4">
              <button onClick={() => setInputMode('text')}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${inputMode === 'text' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                ✏️ Type/Paste Report
              </button>
              <button onClick={() => setReportText(sampleReport)}
                className="px-4 py-2 rounded-lg font-semibold text-sm bg-purple-100 text-purple-700 hover:bg-purple-200 transition-all">
                📋 Load Sample
              </button>
            </div>

            <textarea
              value={reportText}
              onChange={e => setReportText(e.target.value)}
              placeholder={`Paste your blood test report here...\n\nExample:\nHemoglobin: 10.2\nBlood Sugar: 145\nCholesterol: 220\n...`}
              className="w-full h-72 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 resize-none text-sm font-mono"
            />

            <button onClick={analyzeReport} disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg disabled:opacity-50">
              {loading ? '⏳ Analyzing...' : '🔍 Analyze Report'}
            </button>

            <div className="mt-4 p-3 bg-blue-50 rounded-xl">
              <p className="text-xs text-blue-700 font-semibold">📌 Supported Parameters:</p>
              <p className="text-xs text-blue-600 mt-1">Hemoglobin, Blood Sugar, Cholesterol, Triglycerides, WBC, RBC, Platelets, Creatinine, SGPT, SGOT, Uric Acid, Bilirubin</p>
            </div>
          </div>

          {/* Results */}
          <div className="modern-card p-6">
            {!results ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 py-12">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-lg font-semibold">Results will appear here</p>
                <p className="text-sm mt-2">Paste your report and click Analyze</p>
              </div>
            ) : (
              <div className="animate-fadeIn">
                {/* Summary */}
                <div className="flex gap-3 mb-5">
                  <div className="flex-1 p-3 bg-blue-50 rounded-xl text-center">
                    <div className="text-2xl font-bold text-blue-600">{results.results?.length || 0}</div>
                    <div className="text-xs text-blue-600">Parameters Found</div>
                  </div>
                  <div className="flex-1 p-3 bg-green-50 rounded-xl text-center">
                    <div className="text-2xl font-bold text-green-600">{results.normal_count}</div>
                    <div className="text-xs text-green-600">Normal</div>
                  </div>
                  <div className="flex-1 p-3 bg-red-50 rounded-xl text-center">
                    <div className="text-2xl font-bold text-red-600">{results.abnormal_count}</div>
                    <div className="text-xs text-red-600">Need Attention</div>
                  </div>
                </div>

                {/* Parameters */}
                <div className="space-y-2 max-h-52 overflow-y-auto mb-4">
                  {results.results?.map((item, i) => {
                    const cfg = statusConfig[item.status];
                    return (
                      <div key={i} className={`flex items-center justify-between p-3 rounded-xl border ${cfg.bg} ${cfg.border}`}>
                        <div>
                          <span className="font-semibold text-gray-800 text-sm">{item.parameter}</span>
                          <span className="text-gray-500 text-xs ml-2">{item.normal_range}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-sm ${cfg.text}`}>{item.value} {item.unit}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${cfg.badge}`}>
                            {cfg.icon} {item.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Recommendations */}
                {results.recommendations?.length > 0 && (
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                    <p className="font-bold text-orange-700 mb-2">💡 Health Recommendations:</p>
                    <ul className="space-y-1">
                      {results.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-orange-700">{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportAnalyzer;
