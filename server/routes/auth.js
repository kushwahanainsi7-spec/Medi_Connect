import express from 'express';
import jwt from 'jsonwebtoken';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

const router = express.Router();

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ── Patient Register ──
router.post('/patient/register', async (req, res) => {
  try {
    const { name, email, password, phone, age, gender } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required.' });

    const exists = await Patient.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered.' });

    const patient = await Patient.create({ name, email, password, phone, age, gender });
    const token = signToken(patient._id, 'patient');
    res.status(201).json({ token, user: { ...patient.toSafeObject(), role: 'patient' } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Patient Login ──
router.post('/patient/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const patient = await Patient.findOne({ email });
    if (!patient || !(await patient.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signToken(patient._id, 'patient');
    res.json({ token, user: { ...patient.toSafeObject(), role: 'patient' } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Doctor Register ──
router.post('/doctor/register', async (req, res) => {
  try {
    const { name, email, password, phone, specialization, experience, fees, qualifications, bio, city, address, coordinates, availableDays } = req.body;
    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Name, email, password, and specialization are required.' });
    }

    const exists = await Doctor.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered.' });

    const doctor = await Doctor.create({
      name, email, password, phone, specialization,
      experience: Number(experience) || 0,
      fees: Number(fees) || 500,
      qualifications, bio, city, address,
      coordinates: coordinates || { lat: 28.6139, lng: 77.2090 },
      availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    });

    const token = signToken(doctor._id, 'doctor');
    res.status(201).json({ token, user: { ...doctor.toSafeObject(), role: 'doctor' } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Doctor Login ──
router.post('/doctor/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ email });
    if (!doctor || !(await doctor.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signToken(doctor._id, 'doctor');
    res.json({ token, user: { ...doctor.toSafeObject(), role: 'doctor' } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
