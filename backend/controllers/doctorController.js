const DEMO_DOCTORS = [
  {
    _id: 'demo_1', isDemo: true,
    name: 'Rahul Sharma', specialty: 'General Physician',
    experience: 14, rating: 4.8, fee: 500,
    hospital: 'Apollo Hospital, Delhi', location: 'Delhi',
    phone: '+911800001001', email: 'rahul.sharma@medipredict.demo',
    available: true, avatarColor: 'from-blue-500 to-cyan-500',
    bio: 'MBBS, MD – 14 years of primary care expertise',
    languages: ['Hindi', 'English'], consultations: 3200,
  },
  {
    _id: 'demo_2', isDemo: true,
    name: 'Anjali Mehta', specialty: 'Cardiologist',
    experience: 16, rating: 4.9, fee: 1200,
    hospital: 'Fortis Heart Institute, Mumbai', location: 'Mumbai',
    phone: '+911800001002', email: 'anjali.mehta@medipredict.demo',
    available: true, avatarColor: 'from-rose-500 to-pink-500',
    bio: 'MBBS, DM Cardiology – Heart specialist with 16 yrs',
    languages: ['Hindi', 'English', 'Marathi'], consultations: 2800,
  },
  {
    _id: 'demo_3', isDemo: true,
    name: 'Vikram Patel', specialty: 'Dermatologist',
    experience: 11, rating: 4.7, fee: 800,
    hospital: 'Skin Care Clinic, Ahmedabad', location: 'Ahmedabad',
    phone: '+911800001003', email: 'vikram.patel@medipredict.demo',
    available: true, avatarColor: 'from-orange-500 to-amber-500',
    bio: 'MBBS, DVD – Skin, hair & cosmetic dermatology',
    languages: ['Hindi', 'English', 'Gujarati'], consultations: 1900,
  },
  {
    _id: 'demo_4', isDemo: true,
    name: 'Priya Singh', specialty: 'Pediatrician',
    experience: 9, rating: 4.9, fee: 700,
    hospital: 'Rainbow Children Hospital, Bangalore', location: 'Bangalore',
    phone: '+911800001004', email: 'priya.singh@medipredict.demo',
    available: true, avatarColor: 'from-green-500 to-emerald-500',
    bio: 'MBBS, DCH – Child health & development specialist',
    languages: ['Hindi', 'English', 'Kannada'], consultations: 4100,
  },
  {
    _id: 'demo_5', isDemo: true,
    name: 'Amit Verma', specialty: 'Orthopedic',
    experience: 18, rating: 4.8, fee: 1000,
    hospital: 'Max Ortho Centre, Delhi', location: 'Delhi',
    phone: '+911800001005', email: 'amit.verma@medipredict.demo',
    available: true, avatarColor: 'from-purple-500 to-violet-500',
    bio: 'MBBS, MS Ortho – Joints, spine & sports injuries',
    languages: ['Hindi', 'English'], consultations: 2600,
  },
  {
    _id: 'demo_6', isDemo: true,
    name: 'Sneha Reddy', specialty: 'Neurologist',
    experience: 13, rating: 4.7, fee: 1100,
    hospital: 'NIMHANS, Hyderabad', location: 'Hyderabad',
    phone: '+911800001006', email: 'sneha.reddy@medipredict.demo',
    available: false, avatarColor: 'from-indigo-500 to-blue-500',
    bio: 'MBBS, DM Neurology – Brain & nervous system expert',
    languages: ['Hindi', 'English', 'Telugu'], consultations: 1700,
  },
  {
    _id: 'demo_7', isDemo: true,
    name: 'Rajesh Kumar', specialty: 'Pulmonologist',
    experience: 12, rating: 4.6, fee: 900,
    hospital: 'Chest & Lung Clinic, Chennai', location: 'Chennai',
    phone: '+911800001007', email: 'rajesh.kumar@medipredict.demo',
    available: true, avatarColor: 'from-teal-500 to-cyan-500',
    bio: 'MBBS, MD Pulmonology – Asthma, COPD & lung care',
    languages: ['Hindi', 'English', 'Tamil'], consultations: 2100,
  },
  {
    _id: 'demo_8', isDemo: true,
    name: 'Meera Joshi', specialty: 'Gynecologist',
    experience: 15, rating: 4.9, fee: 950,
    hospital: 'Motherhood Hospital, Pune', location: 'Pune',
    phone: '+911800001008', email: 'meera.joshi@medipredict.demo',
    available: true, avatarColor: 'from-fuchsia-500 to-pink-500',
    bio: 'MBBS, MS Gynecology – Women\'s health & maternity',
    languages: ['Hindi', 'English', 'Marathi'], consultations: 3500,
  },
  {
    _id: 'demo_9', isDemo: true,
    name: 'Arjun Nair', specialty: 'Gastroenterologist',
    experience: 10, rating: 4.7, fee: 850,
    hospital: 'Digestive Health Centre, Kochi', location: 'Kochi',
    phone: '+911800001009', email: 'arjun.nair@medipredict.demo',
    available: true, avatarColor: 'from-yellow-500 to-orange-500',
    bio: 'MBBS, DM Gastro – Digestive & liver disorders',
    languages: ['Hindi', 'English', 'Malayalam'], consultations: 1500,
  },
  {
    _id: 'demo_10', isDemo: true,
    name: 'Kavita Desai', specialty: 'Psychiatrist',
    experience: 8, rating: 4.8, fee: 1000,
    hospital: 'Mind Wellness Clinic, Mumbai', location: 'Mumbai',
    phone: '+911800001010', email: 'kavita.desai@medipredict.demo',
    available: true, avatarColor: 'from-sky-500 to-blue-500',
    bio: 'MBBS, MD Psychiatry – Mental health & counselling',
    languages: ['Hindi', 'English', 'Marathi'], consultations: 1200,
  },
];

const diseaseSpecialtyMap = {
  'Flu': 'General Physician', 'Common Cold': 'General Physician',
  'Migraine': 'Neurologist', 'Gastroenteritis': 'Gastroenterologist',
  'Pneumonia': 'Pulmonologist', 'Bronchitis': 'Pulmonologist',
  'Allergy': 'General Physician', 'Hypertension': 'Cardiologist',
  'Diabetes': 'General Physician', 'Asthma': 'Pulmonologist',
};

exports.getDoctorRecommendations = async (req, res) => {
  try {
    const { disease, location } = req.query;
    let list = DEMO_DOCTORS;
    if (disease && diseaseSpecialtyMap[disease])
      list = list.filter(d => d.specialty === diseaseSpecialtyMap[disease]);
    if (location)
      list = list.filter(d => d.location?.toLowerCase().includes(location.toLowerCase()));
    res.json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getDemoAndRealDoctors = async (req, res) => {
  try {
    const User = require('../models/User');
    const { specialty, maxFee, search } = req.query;

    // Real registered doctors
    const realDocs = await User.find(
      { role: 'doctor' },
      'name email specialty fee hospital experience available phone rating avatarColor'
    ).lean();

    // Normalise real doctors to same shape
    const normalised = realDocs.map(d => ({
      ...d,
      _id: d._id.toString(),
      isDemo: false,
      rating: d.rating || 4.5,
      avatarColor: d.avatarColor || 'from-blue-500 to-cyan-500',
      bio: `${d.specialty} specialist at ${d.hospital || 'Private Clinic'}`,
      consultations: Math.floor(Math.random() * 1000) + 500,
      languages: ['Hindi', 'English'],
      location: d.hospital || '',
    }));

    let combined = [...DEMO_DOCTORS, ...normalised];

    // Filters
    if (specialty && specialty !== 'All')
      combined = combined.filter(d => d.specialty === specialty);
    if (maxFee)
      combined = combined.filter(d => d.fee <= Number(maxFee));
    if (search) {
      const q = search.toLowerCase();
      combined = combined.filter(d =>
        d.name?.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q) ||
        d.hospital?.toLowerCase().includes(q) ||
        d.location?.toLowerCase().includes(q)
      );
    }

    res.json(combined);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, doctorName, specialty, date, time, reason, fee,
            paymentMethod, transactionId } = req.body;
    const userId = req.user._id;
    const Appointment = require('../models/Appointment');
    const User        = require('../models/User');
    const Notification = require('../models/Notification');
    const { sendAppointmentConfirmation } = require('../services/emailService');

    const appointment = await Appointment.create({
      userId,
      doctorId: String(doctorId),
      doctorName, specialty, date, time, reason, fee,
      status: 'confirmed',
      paymentStatus:  paymentMethod ? 'paid' : 'unpaid',
      paymentMethod:  paymentMethod || null,
      transactionId:  transactionId || null,
    });

    // Notification for patient
    await Notification.create({
      userId,
      title: '📅 Appointment Confirmed',
      message: `Your appointment with Dr. ${doctorName} on ${new Date(date).toLocaleDateString('en-IN')} at ${time} is confirmed.${ paymentMethod ? ` Payment of ₹${fee} received via ${paymentMethod.toUpperCase()}.` : '' }`,
      type: 'appointment'
    });

    // Send email — non-blocking
    try {
      const user = await User.findById(userId);
      await sendAppointmentConfirmation(user.email, {
        patientName: user.name, doctorName, specialty,
        date: new Date(date).toLocaleDateString('en-IN'), time, reason, fee,
        paymentMethod, transactionId
      });
      // Email doctor if real registered doctor
      const { sendDoctorAppointmentEmail } = require('../services/emailService');
      const doctorUser = await User.findById(doctorId).select('email name').catch(() => null);
      if (doctorUser?.email) {
        await sendDoctorAppointmentEmail(doctorUser.email, {
          doctorName, patientName: user.name, patientEmail: user.email,
          date: new Date(date).toLocaleDateString('en-IN'), time, reason, fee, paymentMethod
        });
      }
    } catch (emailErr) {
      console.warn('Email sending failed (non-critical):', emailErr.message);
    }

    res.status(201).json({ message: 'Appointment booked successfully!', appointment });
  } catch (err) {
    console.error('Booking error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const Appointment = require('../models/Appointment');
    const appointments = await Appointment.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(appointments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
