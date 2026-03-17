const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Prediction = require('../models/Prediction');

const MEDICINES = [
  'Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Metformin', 'Atorvastatin',
  'Omeprazole', 'Cetirizine', 'Azithromycin', 'Pantoprazole', 'Aspirin',
  'Vitamin D3', 'Vitamin C', 'Calcium', 'Iron Tablets', 'Folic Acid',
  'Cough Syrup', 'Antacid', 'Antibiotic', 'Insulin', 'Blood Pressure Tablet'
];

const LAB_TESTS = [
  'Complete Blood Count (CBC)', 'Blood Sugar Fasting', 'HbA1c', 'Lipid Profile',
  'Thyroid Function Test (TFT)', 'Liver Function Test (LFT)', 'Kidney Function Test (KFT)',
  'Urine Routine', 'ECG', 'X-Ray Chest', 'Ultrasound Abdomen', 'MRI Brain',
  'COVID-19 RT-PCR', 'Dengue NS1', 'Malaria Test', 'Vitamin D', 'Vitamin B12',
  'Iron Studies', 'Calcium Test', 'Uric Acid'
];

const DISEASES = [
  'Diabetes', 'Hypertension', 'Malaria', 'Dengue', 'Typhoid', 'Tuberculosis',
  'Asthma', 'Pneumonia', 'Arthritis', 'Migraine', 'Anemia', 'Jaundice',
  'Chickenpox', 'Measles', 'Hepatitis', 'COVID-19', 'Flu', 'Common Cold',
  'Urinary Tract Infection', 'Gastroenteritis'
];

router.get('/', protect, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) return res.json({ doctors: [], medicines: [], labTests: [], diseases: [] });

    const regex = new RegExp(q, 'i');

    const doctors = await User.find({
      role: 'doctor',
      $or: [{ name: regex }, { specialty: regex }, { hospital: regex }]
    }).select('name specialty hospital fee available').limit(5);

    const medicines = MEDICINES.filter(m => regex.test(m)).slice(0, 5).map(m => ({ name: m, type: 'medicine' }));
    const labTests = LAB_TESTS.filter(t => regex.test(t)).slice(0, 5).map(t => ({ name: t, type: 'lab' }));
    const diseases = DISEASES.filter(d => regex.test(d)).slice(0, 5).map(d => ({ name: d, type: 'disease' }));

    res.json({ doctors, medicines, labTests, diseases });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
