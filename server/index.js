import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

import authRoutes from './routes/auth.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import paymentRoutes from './routes/payment.js';
import chatRoutes from './routes/chat.js';
import prescriptionRoutes from './routes/prescriptions.js';
import reportRoutes from './routes/reports.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/reports', reportRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

// Check if MONGO_URI is real or placeholder
const isPlaceholderMongo = !process.env.MONGO_URI ||
  process.env.MONGO_URI.includes('YOUR_USERNAME') ||
  process.env.MONGO_URI.includes('YOUR_PASSWORD');

async function startServer() {
  let mongoUri = process.env.MONGO_URI;

  if (isPlaceholderMongo) {
    console.log('🔧 No real MONGO_URI found — starting in-memory MongoDB (demo mode)...');
    const mongod = await MongoMemoryServer.create();
    mongoUri = mongod.getUri();
    console.log('✅ In-memory MongoDB started');
  }

  await mongoose.connect(mongoUri);
  console.log(`✅ MongoDB connected ${isPlaceholderMongo ? '(in-memory demo mode)' : ''}`);

  // Auto-seed in demo mode
  if (isPlaceholderMongo) {
    await seedDemoData();
  }

  app.listen(PORT, () => {
    console.log(`🚀 MediConnect server running on http://localhost:${PORT}`);
    if (isPlaceholderMongo) {
      console.log('\n📋 Demo credentials (pre-seeded):');
      console.log('  Patients: rahul@test.com / test123 | pooja@test.com / test123');
      console.log('  Doctors:  arjun.mehta@mediconnect.com / doctor123 (8 doctors total)');
      console.log('\n⚠️  Note: In-memory data resets on server restart.');
      console.log('   Add a real MONGO_URI in server/.env for persistent data.\n');
    }
  });
}

async function seedDemoData() {
  const { default: Doctor } = await import('./models/Doctor.js');
  const { default: Patient } = await import('./models/Patient.js');
  const bcrypt = await import('bcryptjs');

  const count = await Doctor.countDocuments();
  if (count > 0) return; // already seeded

  const defaultPassword = await bcrypt.default.hash('doctor123', 12);
  const patientPassword1 = await bcrypt.default.hash('test123', 12);
  const patientPassword2 = await bcrypt.default.hash('test123', 12);

  await Doctor.insertMany([
    { name: 'Arjun Mehta', email: 'arjun.mehta@mediconnect.com', password: defaultPassword, specialization: 'Cardiologist', experience: 12, fees: 800, qualifications: 'MBBS, MD (Cardiology) — AIIMS New Delhi', bio: 'Cardiologist with 12 years of experience in interventional cardiology.', city: 'New Delhi', address: '12, Ansari Road, Daryaganj', coordinates: { lat: 28.6448, lng: 77.2167 }, availableDays: ['Monday', 'Wednesday', 'Friday'] },
    { name: 'Priya Sharma', email: 'priya.sharma@mediconnect.com', password: defaultPassword, specialization: 'Dermatologist', experience: 8, fees: 600, qualifications: 'MBBS, MD (Dermatology) — Maulana Azad Medical College', bio: 'Specializing in acne, eczema, psoriasis, and cosmetic dermatology.', city: 'New Delhi', address: '45, Connaught Place, Central Delhi', coordinates: { lat: 28.6315, lng: 77.2167 }, availableDays: ['Tuesday', 'Thursday', 'Saturday'] },
    { name: 'Rajiv Kumar', email: 'rajiv.kumar@mediconnect.com', password: defaultPassword, specialization: 'General Physician', experience: 15, fees: 400, qualifications: 'MBBS — Delhi University, Fellowship in Internal Medicine', bio: 'General physician providing comprehensive primary care for all ages.', city: 'New Delhi', address: '78-A, Lajpat Nagar II', coordinates: { lat: 28.5675, lng: 77.2436 }, availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { name: 'Sneha Iyer', email: 'sneha.iyer@mediconnect.com', password: defaultPassword, specialization: 'Neurologist', experience: 10, fees: 900, qualifications: 'MBBS, DM (Neurology) — National Institute of Mental Health', bio: 'Neurologist specializing in headaches, epilepsy, and stroke management.', city: 'Mumbai', address: '14, Marine Lines, South Mumbai', coordinates: { lat: 18.9522, lng: 72.8196 }, availableDays: ['Monday', 'Wednesday', 'Friday'] },
    { name: 'Vikram Patel', email: 'vikram.patel@mediconnect.com', password: defaultPassword, specialization: 'Orthopedist', experience: 14, fees: 700, qualifications: 'MBBS, MS (Orthopaedics) — KEM Hospital Mumbai', bio: 'Orthopedic surgeon with expertise in joint replacement and sports injuries.', city: 'Mumbai', address: '230, Linking Road, Bandra West', coordinates: { lat: 19.0544, lng: 72.8356 }, availableDays: ['Tuesday', 'Thursday', 'Saturday'] },
    { name: 'Ananya Nair', email: 'ananya.nair@mediconnect.com', password: defaultPassword, specialization: 'Pediatrician', experience: 9, fees: 500, qualifications: 'MBBS, MD (Pediatrics) — Amrita Institute of Medical Sciences', bio: 'Caring for children from birth through adolescence with a gentle approach.', city: 'Bangalore', address: '67, Indiranagar 12th Main, Bengaluru', coordinates: { lat: 12.9784, lng: 77.6408 }, availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { name: 'Suresh Gupta', email: 'suresh.gupta@mediconnect.com', password: defaultPassword, specialization: 'Ophthalmologist', experience: 11, fees: 650, qualifications: 'MBBS, MS (Ophthalmology) — Sankara Nethralaya Chennai', bio: 'Eye specialist with extensive experience in cataract surgery and LASIK.', city: 'Chennai', address: '18, Anna Salai, Teynampet', coordinates: { lat: 13.0418, lng: 80.2341 }, availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'] },
    { name: 'Kavitha Reddy', email: 'kavitha.reddy@mediconnect.com', password: defaultPassword, specialization: 'Psychiatrist', experience: 7, fees: 1000, qualifications: 'MBBS, MD (Psychiatry) — NIMHANS Bangalore', bio: 'Providing compassionate mental health care with evidence-based treatment.', city: 'Bangalore', address: '45, Koramangala 5th Block, Bengaluru', coordinates: { lat: 12.9316, lng: 77.6182 }, availableDays: ['Tuesday', 'Thursday', 'Saturday'] },
  ]);

  await Patient.insertMany([
    { name: 'Rahul Singh', email: 'rahul@test.com', password: patientPassword1, phone: '9876543210', age: 28, gender: 'male' },
    { name: 'Pooja Verma', email: 'pooja@test.com', password: patientPassword2, phone: '9876543211', age: 32, gender: 'female' },
  ]);

  console.log('🌱 Demo data seeded: 8 doctors + 2 test patients');
}

startServer().catch(err => {
  console.error('❌ Server failed to start:', err.message);
  process.exit(1);
});
