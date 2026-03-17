import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const ReminderContext = createContext();

const TIME_HOURS = { morning: 8, afternoon: 14, evening: 20 };

export const ReminderProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [popupQueue, setPopupQueue] = useState([]);   // array of popup objects
  const [reminders, setReminders] = useState([]);
  const triggeredRef = useRef(new Set());             // track already-triggered keys this session

  const fetchReminders = useCallback(async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/reminders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(res.data || []);
    } catch { /* silent */ }
  }, [user]);

  // Expose method so other components can push emergency/checkup popups
  const pushPopup = useCallback((popup) => {
    setPopupQueue(q => {
      // avoid duplicate type in queue
      if (q.find(p => p.type === popup.type && p.id === popup.id)) return q;
      return [...q, { ...popup, queueId: Date.now() + Math.random() }];
    });
  }, []);

  const dismissPopup = useCallback((queueId) => {
    setPopupQueue(q => q.filter(p => p.queueId !== queueId));
  }, []);

  // Scheduler: runs every 30 seconds, checks if any reminder should fire
  useEffect(() => {
    if (!user) return;
    fetchReminders();

    const tick = () => {
      const now = new Date();
      const hh = now.getHours();
      const mm = now.getMinutes();

      setReminders(current => {
        current.forEach(r => {
          if (r.type !== 'medicine') return;

          let targetHour, targetMin = 0;
          if (r.time === 'custom' && r.customTime) {
            const [ch, cm] = r.customTime.split(':').map(Number);
            targetHour = ch; targetMin = cm;
          } else {
            targetHour = TIME_HOURS[r.time] ?? 8;
          }

          const key = `${r._id}-${now.toDateString()}-${targetHour}`;
          if (hh === targetHour && mm === targetMin && !triggeredRef.current.has(key)) {
            triggeredRef.current.add(key);
            setPopupQueue(q => [...q, {
              queueId: Date.now() + Math.random(),
              type: 'medicine',
              id: r._id,
              medicineName: r.medicineName,
              dosage: r.dosage,
              time: r.time,
            }]);
          }
        });
        return current;
      });
    };

    const interval = setInterval(tick, 30000);
    tick(); // run immediately on mount
    return () => clearInterval(interval);
  }, [user, fetchReminders]);

  // Auto-trigger checkup reminder once per session if user has no recent checkup popup
  useEffect(() => {
    if (!user) return;
    const key = 'checkup-shown-' + new Date().toDateString();
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      setTimeout(() => {
        setPopupQueue(q => [...q, {
          queueId: Date.now(),
          type: 'checkup',
          id: 'checkup',
        }]);
      }, 45000); // show after 45s of session
    }
  }, [user]);

  return (
    <ReminderContext.Provider value={{ popupQueue, pushPopup, dismissPopup, reminders, fetchReminders }}>
      {children}
    </ReminderContext.Provider>
  );
};
