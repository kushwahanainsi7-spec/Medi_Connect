import express from 'express';
import Report from '../models/Report.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/reports/:appointmentId — doctor only (includes suggestedMedicines)
router.get('/:appointmentId', authenticateToken, requireRole('doctor'), async (req, res) => {
  try {
    const report = await Report.findOne({ appointment: req.params.appointmentId });
    if (!report) return res.status(404).json({ message: 'Report not yet submitted by patient.' });
    res.json({ report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
