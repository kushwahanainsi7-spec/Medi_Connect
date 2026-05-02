import express from 'express';
import Appointment from '../models/Appointment.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/appointments/:id — single appointment
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id)
      .populate('patient', '-password')
      .populate('doctor', '-password');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment: appt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/patient/:patientId
router.get('/patient/:patientId', authenticateToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.params.patientId })
      .populate('doctor', '-password')
      .sort({ date: -1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/doctor/:doctorId
router.get('/doctor/:doctorId', authenticateToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.params.doctorId })
      .populate('patient', '-password')
      .populate('doctor', '-password')
      .sort({ date: 1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/booked-slots?doctorId=&date=
router.get('/booked-slots', authenticateToken, async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const appts = await Appointment.find({
      doctor: doctorId,
      date: { $gte: start, $lte: end },
      status: { $ne: 'pending' },
    });
    const slots = appts.map(a => a.timeSlot);
    res.json({ slots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
