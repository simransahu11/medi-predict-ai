import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ReminderProvider } from './context/ReminderContext';
import Navbar from './components/Navbar';
import FloatingChatbot from './components/FloatingChatbot';
import ReminderPopup from './components/ReminderPopup';

// Existing pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SymptomChecker from './pages/SymptomChecker';
import VoiceSymptomChecker from './pages/VoiceSymptomChecker';
import PredictionResult from './pages/PredictionResult';
import PredictionHistory from './pages/PredictionHistory';
import Chatbot from './pages/Chatbot';
import DoctorRecommendation from './pages/DoctorRecommendation';
import AdminPanel from './pages/AdminPanel';
import Pharmacy from './pages/Pharmacy';
import LabTests from './pages/LabTests';
import HealthDashboard from './pages/HealthDashboard';
import MedicineReminder from './pages/MedicineReminder';
import HealthBlog from './pages/HealthBlog';
import UserProfile from './pages/UserProfile';
import DoctorDashboard from './pages/DoctorDashboard';
import LabDashboard from './pages/LabDashboard';
import PharmacyDashboard from './pages/PharmacyDashboard';
import ReportAnalyzer from './pages/ReportAnalyzer';
import VoiceHealthAssistant from './pages/VoiceHealthAssistant';
import CameraDiseaseScan from './pages/CameraDiseaseScan';

// New pages
import HealthTimeline from './pages/HealthTimeline';
import HealthRecords from './pages/HealthRecords';
import DigitalPrescription from './pages/DigitalPrescription';
import LiveChat from './pages/LiveChat';
import OrderTracking from './pages/OrderTracking';
import MedicineSubscription from './pages/MedicineSubscription';
import PharmacyInventory from './pages/PharmacyInventory';
import LabReportViewer from './pages/LabReportViewer';
import GlobalSearch from './pages/GlobalSearch';
import NearbyHospitals from './pages/NearbyHospitals';

const PrivateRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-pulse">🏥</div>
        <p className="text-gray-500 font-semibold">Loading MediPredict AI...</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <ReminderProvider>
              <AppContent />
            </ReminderProvider>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { user } = React.useContext(AuthContext);

  return (
    <div className="min-h-screen relative">
      <Navbar />
      <ReminderPopup />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/health-blog" element={<HealthBlog />} />
        <Route path="/search" element={<GlobalSearch />} />

        {/* Patient */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/health-dashboard" element={<PrivateRoute><HealthDashboard /></PrivateRoute>} />
        <Route path="/symptom-checker" element={<PrivateRoute><SymptomChecker /></PrivateRoute>} />
        <Route path="/voice-checker" element={<PrivateRoute><VoiceSymptomChecker /></PrivateRoute>} />
        <Route path="/prediction/:id" element={<PrivateRoute><PredictionResult /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><PredictionHistory /></PrivateRoute>} />
        <Route path="/chatbot" element={<PrivateRoute><Chatbot /></PrivateRoute>} />
        <Route path="/doctors" element={<PrivateRoute><DoctorRecommendation /></PrivateRoute>} />
        <Route path="/pharmacy" element={<PrivateRoute><Pharmacy /></PrivateRoute>} />
        <Route path="/lab-tests" element={<PrivateRoute><LabTests /></PrivateRoute>} />
        <Route path="/reminders" element={<PrivateRoute><MedicineReminder /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><UserProfile /></PrivateRoute>} />
        <Route path="/report-analyzer" element={<PrivateRoute><ReportAnalyzer /></PrivateRoute>} />
        <Route path="/voice-assistant" element={<PrivateRoute><VoiceHealthAssistant /></PrivateRoute>} />
        <Route path="/camera" element={<PrivateRoute><CameraDiseaseScan /></PrivateRoute>} />

        {/* New patient pages */}
        <Route path="/timeline" element={<PrivateRoute><HealthTimeline /></PrivateRoute>} />
        <Route path="/health-records" element={<PrivateRoute><HealthRecords /></PrivateRoute>} />
        <Route path="/prescriptions" element={<PrivateRoute><DigitalPrescription /></PrivateRoute>} />
        <Route path="/chat" element={<PrivateRoute><LiveChat /></PrivateRoute>} />
        <Route path="/order-tracking" element={<PrivateRoute><OrderTracking /></PrivateRoute>} />
        <Route path="/subscriptions" element={<PrivateRoute><MedicineSubscription /></PrivateRoute>} />
        <Route path="/lab-reports" element={<PrivateRoute><LabReportViewer /></PrivateRoute>} />
        <Route path="/nearby-hospitals" element={<PrivateRoute><NearbyHospitals /></PrivateRoute>} />

        {/* Role dashboards */}
        <Route path="/doctor-dashboard" element={<PrivateRoute><DoctorDashboard /></PrivateRoute>} />
        <Route path="/lab-dashboard" element={<PrivateRoute><LabDashboard /></PrivateRoute>} />
        <Route path="/pharmacy-dashboard" element={<PrivateRoute><PharmacyDashboard /></PrivateRoute>} />
        <Route path="/inventory" element={<PrivateRoute><PharmacyInventory /></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
      </Routes>
      {user && <FloatingChatbot />}
    </div>
  );
}

export default App;
