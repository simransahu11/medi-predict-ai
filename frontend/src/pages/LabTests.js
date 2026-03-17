import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MedicalDisclaimer from '../components/MedicalDisclaimer';

const labTests = [
  {
    id: 'lt1',
    name: 'Complete Blood Count (CBC)',
    description: 'Comprehensive blood analysis including RBC, WBC, platelets',
    price: 350,
    duration: '6 hours',
    icon: '🩸'
  },
  {
    id: 'lt2',
    name: 'Diabetes Test (HbA1c)',
    description: 'Blood sugar level monitoring for diabetes management',
    price: 450,
    duration: '24 hours',
    icon: '💉'
  },
  {
    id: 'lt3',
    name: 'Thyroid Profile',
    description: 'T3, T4, TSH levels for thyroid function assessment',
    price: 550,
    duration: '24 hours',
    icon: '🧬'
  },
  {
    id: 'lt4',
    name: 'COVID-19 RT-PCR',
    description: 'Accurate COVID-19 detection test',
    price: 600,
    duration: '12 hours',
    icon: '🦠'
  },
  {
    id: 'lt5',
    name: 'Lipid Profile',
    description: 'Cholesterol and triglycerides measurement',
    price: 400,
    duration: '12 hours',
    icon: '❤️'
  },
  {
    id: 'lt6',
    name: 'Liver Function Test (LFT)',
    description: 'Comprehensive liver health assessment',
    price: 500,
    duration: '24 hours',
    icon: '🫀'
  },
  {
    id: 'lt7',
    name: 'Kidney Function Test (KFT)',
    description: 'Creatinine, urea, and electrolyte levels',
    price: 480,
    duration: '24 hours',
    icon: '🫀'
  },
  {
    id: 'lt8',
    name: 'Full Body Checkup',
    description: 'Comprehensive health screening with 60+ parameters',
    price: 2500,
    duration: '48 hours',
    icon: '🏥'
  },
  {
    id: 'lt9',
    name: 'Vitamin D Test',
    description: 'Vitamin D deficiency detection',
    price: 800,
    duration: '24 hours',
    icon: '☀️'
  },
  {
    id: 'lt10',
    name: 'Allergy Test Panel',
    description: 'Comprehensive allergen screening',
    price: 1200,
    duration: '48 hours',
    icon: '🤧'
  }
];

const LabTests = () => {
  const [labs, setLabs] = useState([]);
  const [city, setCity] = useState('');
  const [selectedTest, setSelectedTest] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    patientName: '',
    address: '',
    phone: '',
    bookingDate: '',
    sampleCollectionType: 'home'
  });
  const [searchTest, setSearchTest] = useState('');

  useEffect(() => {
    if (city) fetchLabs();
  }, [city]);

  const fetchLabs = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/lab/labs?city=${city}`);
      setLabs(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const bookTest = async () => {
    if (!selectedTest || !bookingData.patientName || !bookingData.address || !bookingData.bookingDate) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/lab/book', {
        testName: selectedTest.name,
        price: selectedTest.price,
        ...bookingData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ Test booked successfully! We will contact you soon.');
      setShowBookingForm(false);
      setSelectedTest(null);
      setBookingData({
        patientName: '',
        address: '',
        phone: '',
        bookingDate: '',
        sampleCollectionType: 'home'
      });
    } catch (error) {
      alert('❌ Failed to book test. Please try again.');
    }
  };

  const handleBookTest = (test) => {
    setSelectedTest(test);
    setShowBookingForm(true);
  };

  const filteredTests = labTests.filter(test =>
    test.name.toLowerCase().includes(searchTest.toLowerCase())
  );

  return (
    <div className="min-h-screen py-6 md:py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-3 gradient-text animate-fadeIn">🔬 Lab Tests & Diagnostics</h1>
        <p className="text-center text-gray-600 mb-4 md:mb-6 text-sm md:text-base">Book lab tests with home sample collection</p>

        {/* Medical Disclaimer */}
        <MedicalDisclaimer
          variant="info"
          title="Medical Guidance"
          message="Lab tests should be taken only after consultation with a medical professional. Please consult a doctor before scheduling diagnostic tests. Results should be interpreted by a qualified healthcare provider."
        />

        {/* Call for Information Banner */}
        <div className="modern-card p-4 mb-6 bg-gradient-to-r from-purple-50 to-violet-50 border-2 border-purple-300 max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-center sm:text-left flex-1">
              <p className="font-bold text-purple-700 text-lg">📞 Call for Lab Information</p>
              <p className="text-purple-600 text-sm">Have questions about tests? Call us for test details, pricing, home collection availability and reports.</p>
            </div>
            <div className="flex flex-col gap-2">
              <a href="tel:+911800005678"
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-violet-600 transition-all shadow-lg text-sm whitespace-nowrap">
                📞 Call: 1800-005-678
              </a>
              <a href="https://wa.me/911234567891" target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg text-sm whitespace-nowrap">
                💬 WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>

        {/* Available Lab Tests Section */}
        <div className="mb-8 md:mb-12">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-4 md:mb-6 gap-3">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">🧪 Available Lab Tests</h2>
            <div className="glass-effect px-4 py-2 rounded-lg">
              <span className="text-emerald-600 font-semibold text-sm md:text-base">{filteredTests.length} Tests Available</span>
            </div>
          </div>

          {/* Search Tests */}
          <div className="glass-effect p-3 md:p-4 rounded-2xl shadow-lg mb-4 md:mb-6">
            <input
              type="text"
              placeholder="🔍 Search lab tests..."
              value={searchTest}
              onChange={(e) => setSearchTest(e.target.value)}
              className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-blue-300 rounded-xl focus:border-blue-500 transition-all text-sm md:text-base"
            />
          </div>

          {/* Lab Tests Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
            {filteredTests.map(test => (
              <div key={test.id} className="modern-card p-4 md:p-5 card-hover animate-fadeIn">
                <div className="text-4xl md:text-5xl text-center mb-3">{test.icon}</div>
                <h3 className="font-bold text-base md:text-lg text-gray-800 mb-2">{test.name}</h3>
                <p className="text-xs md:text-sm text-gray-600 mb-3 h-12">{test.description}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xl md:text-2xl font-bold text-blue-600">₹{test.price}</p>
                    <p className="text-xs text-gray-500">⏱️ {test.duration}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => handleBookTest(test)}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all text-sm md:text-base"
                >
                  📝 Book Test
                </button>
              </div>
            ))}
          </div>
        </div>
        {/* Booking Form Modal */}
        {showBookingForm && selectedTest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="glass-effect p-6 md:p-8 rounded-3xl shadow-2xl max-w-2xl w-full animate-scaleIn max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4 md:mb-6">
                <h2 className="text-2xl md:text-3xl font-bold gradient-text">Book Lab Test</h2>
                <button
                  onClick={() => setShowBookingForm(false)}
                  className="text-3xl md:text-4xl text-gray-500 hover:text-red-500 transition-all"
                >
                  ×
                </button>
              </div>

              {/* Selected Test Info */}
              <div className="bg-gradient-to-r from-blue-100 to-cyan-100 p-4 md:p-5 rounded-2xl mb-4 md:mb-6">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="text-4xl md:text-5xl">{selectedTest.icon}</div>
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800">{selectedTest.name}</h3>
                    <p className="text-gray-600 text-xs md:text-sm">{selectedTest.description}</p>
                    <p className="text-xl md:text-2xl font-bold text-blue-600 mt-2">₹{selectedTest.price}</p>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="space-y-3 md:space-y-4">
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">👤 Patient Name *</label>
                  <input
                    type="text"
                    placeholder="Enter patient name"
                    value={bookingData.patientName}
                    onChange={(e) => setBookingData({...bookingData, patientName: e.target.value})}
                    className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all text-sm md:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">📍 Address *</label>
                  <textarea
                    placeholder="Enter complete address"
                    value={bookingData.address}
                    onChange={(e) => setBookingData({...bookingData, address: e.target.value})}
                    className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all text-sm md:text-base"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">📞 Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={bookingData.phone}
                    onChange={(e) => setBookingData({...bookingData, phone: e.target.value})}
                    className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all text-sm md:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">📅 Preferred Date *</label>
                  <input
                    type="date"
                    value={bookingData.bookingDate}
                    onChange={(e) => setBookingData({...bookingData, bookingDate: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 transition-all text-sm md:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">🏠 Sample Collection</label>
                  <div className="grid grid-cols-2 gap-3 md:gap-4">
                    <button
                      onClick={() => setBookingData({...bookingData, sampleCollectionType: 'home'})}
                      className={`px-3 md:px-4 py-2 md:py-3 rounded-xl font-semibold transition-all text-sm md:text-base ${
                        bookingData.sampleCollectionType === 'home'
                          ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      🏠 Home
                    </button>
                    <button
                      onClick={() => setBookingData({...bookingData, sampleCollectionType: 'lab'})}
                      className={`px-3 md:px-4 py-2 md:py-3 rounded-xl font-semibold transition-all text-sm md:text-base ${
                        bookingData.sampleCollectionType === 'lab'
                          ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      🏥 Lab
                    </button>
                  </div>
                </div>

                <button
                  onClick={bookTest}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 md:py-4 rounded-xl font-bold text-base md:text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
                >
                  ✅ Confirm Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Find Labs by City Section */}
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 md:mb-6">🏛️ Find Labs Near You</h2>
          
          <div className="glass-effect p-4 md:p-6 rounded-2xl shadow-lg mb-4 md:mb-6">
            <input
              type="text"
              placeholder="📍 Enter your city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-emerald-300 rounded-xl focus:border-emerald-500 transition-all text-sm md:text-base"
            />
          </div>

          {labs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {labs.map(lab => (
                <div key={lab._id} className="modern-card p-4 md:p-6 card-hover">
                  <div className="text-3xl md:text-4xl mb-3">🏥</div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">{lab.name}</h3>
                  <p className="text-sm md:text-base text-gray-600 mb-2">📍 {lab.city}</p>
                  <p className="text-sm md:text-base text-gray-600 mb-2">📞 {lab.phone}</p>
                  <div className="flex items-center gap-1 mb-4">
                    <span className="text-yellow-500">⭐</span>
                    <span className="font-semibold text-sm md:text-base">{lab.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : city ? (
            <div className="text-center py-8 md:py-12">
              <div className="text-5xl md:text-6xl mb-4">🔍</div>
              <p className="text-gray-500 text-base md:text-lg">No labs found in {city}</p>
            </div>
          ) : (
            <div className="text-center py-8 md:py-12">
              <div className="text-5xl md:text-6xl mb-4">🏛️</div>
              <p className="text-gray-500 text-base md:text-lg">Enter your city to find nearby labs</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabTests;
