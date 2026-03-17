# 🧪 QUICK TEST GUIDE - New Features

## Test All Features in 10 Minutes

### 1. Voice Symptom Checker (2 min)
```
1. Go to http://localhost:3000/voice-checker
2. Click "Start Voice Input"
3. Say: "I have fever and headache"
4. Check if symptoms are added
5. Click "Get Prediction"
```

### 2. AI Chatbot (2 min)
```
1. Go to http://localhost:3000/chatbot
2. Type: "What should I do for fever?"
3. Check bot response
4. Type: "I have chest pain"
5. Check emergency detection
```

### 3. Doctor Recommendations (2 min)
```
1. Go to http://localhost:3000/doctors
2. Enter disease: "Flu"
3. Enter location: "Delhi"
4. Click Search
5. View doctor list
```

### 4. Appointment Booking (2 min)
```
1. On doctors page
2. Click "Book Appointment" on any doctor
3. Select date (tomorrow)
4. Select time (10:00 AM)
5. Enter reason: "Consultation"
6. Click Confirm
```

### 5. Emergency Alert (1 min)
```
1. Go to symptom checker
2. Select: chest_pain, difficulty_breathing
3. Submit prediction
4. Check for red emergency banner
5. Listen for voice alert
```

### 6. Admin Panel (1 min)
```
1. Go to http://localhost:3000/admin
2. View total predictions
3. Check disease distribution chart
4. View statistics
```

## ✅ Success Checklist

- [ ] Voice input works
- [ ] Chatbot responds
- [ ] Doctors display
- [ ] Appointment books
- [ ] Emergency alert shows
- [ ] Risk score displays
- [ ] Text-to-speech works
- [ ] Admin panel loads
- [ ] Navigation updated
- [ ] All links work

## 🎯 Expected Results

### Voice Checker
- Microphone permission requested
- Voice detected and transcribed
- Symptoms auto-added
- Voice feedback given

### Chatbot
- Messages display
- Bot responds instantly
- Emergency keywords detected
- Conversation flows naturally

### Doctors
- List of 5 doctors shown
- Filtering works
- Ratings displayed
- Booking form appears

### Appointments
- Form validates
- Confirmation message
- Appointment saved
- Success alert shown

### Emergency
- Red banner with pulse animation
- "EMERGENCY ALERT" text
- Voice warning
- Immediate action advice

### Admin
- Statistics cards
- Bar chart renders
- Numbers accurate
- Responsive layout

## 🐛 Troubleshooting

### Voice Not Working
- Use Chrome or Edge
- Allow microphone permission
- Check browser console

### Chatbot Not Responding
- Check backend is running
- Verify token in localStorage
- Check network tab

### Doctors Not Loading
- Backend must be running
- Check API endpoint
- Verify authentication

### No Emergency Alert
- Select emergency symptoms
- Check prediction response
- Verify isEmergency field

## 📝 Test Data

### Symptoms for Testing
- Normal: fever, headache, cough
- Emergency: chest_pain, difficulty_breathing
- Moderate: nausea, vomiting, dizziness

### Doctor Search
- Disease: Flu, Migraine, Asthma
- Location: Delhi, Mumbai, Bangalore

### Chatbot Queries
- "What is fever?"
- "I have headache"
- "Emergency help"
- "Find doctor"

## ✨ All Features Working!

If all tests pass, your system is fully functional with all 12 advanced features! 🎉
