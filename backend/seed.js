const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');
const Medicine = require('./models/Medicine');
const Lab = require('./models/Lab');

mongoose.connect('mongodb+srv://medipredictai:Simr@n0902@cluster0.6qxg6ct.mongodb.net/medipredict')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const seedData = async () => {
  try {
    // Clear existing data
    await Doctor.deleteMany({});
    await Medicine.deleteMany({});
    await Lab.deleteMany({});

    // Seed Doctors
    const doctors = await Doctor.insertMany([
      { name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist', experience: 15, rating: 4.8, fees: 800, city: 'Mumbai', hospital: 'Apollo Hospital', available: true },
      { name: 'Dr. Priya Sharma', specialization: 'Dermatologist', experience: 10, rating: 4.7, fees: 600, city: 'Delhi', hospital: 'Max Hospital', available: true },
      { name: 'Dr. Amit Patel', specialization: 'General Physician', experience: 12, rating: 4.6, fees: 500, city: 'Bangalore', hospital: 'Fortis Hospital', available: true },
      { name: 'Dr. Sneha Reddy', specialization: 'Pediatrician', experience: 8, rating: 4.9, fees: 700, city: 'Hyderabad', hospital: 'Care Hospital', available: true },
      { name: 'Dr. Vikram Singh', specialization: 'Orthopedic', experience: 20, rating: 4.8, fees: 900, city: 'Pune', hospital: 'Ruby Hall Clinic', available: true }
    ]);

    // Seed Medicines
    const medicines = await Medicine.insertMany([
      { name: 'Paracetamol 500mg', description: 'Pain relief and fever reducer', price: 20, stock: 500, category: 'Pain Relief', manufacturer: 'Cipla' },
      { name: 'Amoxicillin 250mg', description: 'Antibiotic for bacterial infections', price: 150, stock: 200, category: 'Antibiotic', manufacturer: 'Sun Pharma' },
      { name: 'Cetirizine 10mg', description: 'Allergy relief medication', price: 50, stock: 300, category: 'Allergy', manufacturer: 'Dr Reddy' },
      { name: 'Omeprazole 20mg', description: 'Reduces stomach acid', price: 80, stock: 250, category: 'Gastric', manufacturer: 'Lupin' },
      { name: 'Metformin 500mg', description: 'Diabetes management', price: 100, stock: 400, category: 'Diabetes', manufacturer: 'Cipla' },
      { name: 'Aspirin 75mg', description: 'Blood thinner and pain relief', price: 30, stock: 350, category: 'Cardiovascular', manufacturer: 'Bayer' },
      { name: 'Vitamin D3', description: 'Bone health supplement', price: 120, stock: 180, category: 'Supplement', manufacturer: 'HealthKart' },
      { name: 'Cough Syrup', description: 'Relief from cough and cold', price: 90, stock: 220, category: 'Cold & Flu', manufacturer: 'Dabur' }
    ]);

    // Seed Labs
    const labs = await Lab.insertMany([
      { name: 'PathLab Diagnostics', city: 'Mumbai', address: 'Andheri West', phone: '9876543210', rating: 4.5, tests: ['Blood Test', 'X-Ray', 'MRI', 'CT Scan'] },
      { name: 'Dr Lal PathLabs', city: 'Delhi', address: 'Connaught Place', phone: '9876543211', rating: 4.7, tests: ['Blood Test', 'Urine Test', 'ECG', 'Ultrasound'] },
      { name: 'Thyrocare', city: 'Bangalore', address: 'Koramangala', phone: '9876543212', rating: 4.6, tests: ['Thyroid Test', 'Diabetes Test', 'Lipid Profile'] },
      { name: 'Metropolis Healthcare', city: 'Hyderabad', address: 'Banjara Hills', phone: '9876543213', rating: 4.8, tests: ['Blood Test', 'COVID Test', 'Allergy Test'] },
      { name: 'SRL Diagnostics', city: 'Pune', address: 'Shivaji Nagar', phone: '9876543214', rating: 4.4, tests: ['Blood Test', 'X-Ray', 'Bone Density Test'] }
    ]);

    console.log('✅ Database seeded successfully!');
    console.log(`${doctors.length} doctors added`);
    console.log(`${medicines.length} medicines added`);
    console.log(`${labs.length} labs added`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
