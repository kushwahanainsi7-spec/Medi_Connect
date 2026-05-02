import express from 'express';
import Doctor from '../models/Doctor.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/doctors — list with filters
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { specialization, city, maxFee } = req.query;
    const filter = {};
    if (specialization && specialization !== 'All') filter.specialization = specialization;
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (maxFee) filter.fees = { $lte: Number(maxFee) };

    const doctors = await Doctor.find(filter).select('-password');
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/doctors/:id — single doctor
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select('-password');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json({ doctor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
