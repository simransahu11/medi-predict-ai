import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ReminderContext } from '../context/ReminderContext';

/* ─── Individual Popup Card ─────────────────────────────────────────────── */
const PopupCard = ({ popup, onDismiss }) => {
  const navigate = useNavigate();

  const logAction = async (status) => {
    if (popup.type === 'medicine' && popup.id) {
      try {
        const token = localStorage.getItem('token');
        await axios.post(`http://localhost:5000/api/reminders/${popup.id}/log`,
          { status },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch { /* silent */ }
    }
    onDismiss();
  };

  /* ── Medicine Popup ── */
  if (popup.type === 'medicine') {
    return (
      <div className="reminder-popup medicine animate-slideInRight">
        <div className="popup-header medicine-header">
          <span className="popup-icon">⏰</span>
          <div>
            <p className="popup-title">Medicine Reminder</p>
            <p className="popup-subtitle">Time to take your medicine</p>
          </div>
          <button className="popup-close" onClick={onDismiss}>✕</button>
        </div>
        <div className="popup-body">
          <div className="popup-info-row">
            <span className="popup-label">💊 Medicine</span>
            <span className="popup-value">{popup.medicineName}</span>
          </div>
          <div className="popup-info-row">
            <span className="popup-label">📏 Dosage</span>
            <span className="popup-value">{popup.dosage}</span>
          </div>
          <div className="popup-info-row">
            <span className="popup-label">🕐 Time</span>
            <span className="popup-value capitalize">{popup.time}</span>
          </div>
        </div>
        <div className="popup-actions">
          <button className="popup-btn primary" onClick={() => logAction('taken')}>
            ✅ Mark as Taken
          </button>
          <button className="popup-btn secondary" onClick={() => { logAction('skipped'); }}>
            ⏱ Remind Later
          </button>
        </div>
      </div>
    );
  }

  /* ── Checkup Popup ── */
  if (popup.type === 'checkup') {
    return (
      <div className="reminder-popup checkup animate-slideInRight">
        <div className="popup-header checkup-header">
          <span className="popup-icon">🩺</span>
          <div>
            <p className="popup-title">Health Check Reminder</p>
            <p className="popup-subtitle">Stay on top of your health</p>
          </div>
          <button className="popup-close" onClick={onDismiss}>✕</button>
        </div>
        <div className="popup-body">
          <p className="popup-message">
            It has been a while since your last health checkup. We recommend scheduling a routine medical checkup to stay healthy.
          </p>
        </div>
        <div className="popup-actions">
          <button className="popup-btn primary" onClick={() => { navigate('/lab-tests'); onDismiss(); }}>
            🔬 Book Lab Test
          </button>
          <button className="popup-btn secondary" onClick={onDismiss}>
            ⏱ Remind Later
          </button>
        </div>
      </div>
    );
  }

  /* ── Emergency Popup ── */
  if (popup.type === 'emergency') {
    return (
      <div className="reminder-popup emergency animate-slideInRight">
        <div className="popup-header emergency-header">
          <span className="popup-icon animate-pulse">⚠️</span>
          <div>
            <p className="popup-title">Health Alert</p>
            <p className="popup-subtitle">Immediate attention required</p>
          </div>
          <button className="popup-close emergency-close" onClick={onDismiss}>✕</button>
        </div>
        <div className="popup-body">
          <p className="popup-message emergency-message">
            {popup.message || 'Your symptoms indicate a possible health risk. Please consult a doctor immediately.'}
          </p>
          {popup.symptoms?.length > 0 && (
            <div className="popup-symptoms">
              {popup.symptoms.map((s, i) => (
                <span key={i} className="symptom-tag">{s}</span>
              ))}
            </div>
          )}
        </div>
        <div className="popup-actions">
          <button className="popup-btn danger" onClick={() => { navigate('/doctors'); onDismiss(); }}>
            👨‍⚕️ Book Doctor
          </button>
          <button className="popup-btn secondary" onClick={() => { navigate('/dashboard?tab=emergency'); onDismiss(); }}>
            🏥 View Hospitals
          </button>
        </div>
      </div>
    );
  }

  return null;
};

/* ─── Popup Container ────────────────────────────────────────────────────── */
const ReminderPopup = () => {
  const { popupQueue, dismissPopup } = useContext(ReminderContext);

  if (!popupQueue.length) return null;

  return (
    <div className="popup-container">
      {popupQueue.slice(0, 3).map(popup => (
        <PopupCard
          key={popup.queueId}
          popup={popup}
          onDismiss={() => dismissPopup(popup.queueId)}
        />
      ))}
    </div>
  );
};

export default ReminderPopup;
