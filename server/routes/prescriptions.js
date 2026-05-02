import express from 'express';
import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import Report from '../models/Report.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { sendEmail } from '../utils/mailer.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

const router = express.Router();

// GET /api/prescriptions/:appointmentId — patient view (no suggestedMedicines)
router.get('/:appointmentId', authenticateToken, async (req, res) => {
  try {
    const prescription = await Prescription.findOne({ appointment: req.params.appointmentId })
      .populate('doctor', '-password')
      .populate('patient', '-password');
    if (!prescription) return res.status(404).json({ message: 'Prescription not yet available.' });
    res.json({ prescription });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/prescriptions/:appointmentId — doctor approves/edits
router.put('/:appointmentId', authenticateToken, requireRole('doctor'), async (req, res) => {
  try {
    const { diagnosis, medicines, notes } = req.body;
    const appointmentId = req.params.appointmentId;

    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'email name')
      .populate('doctor', 'name');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });

    const prescription = await Prescription.findOneAndUpdate(
      { appointment: appointmentId },
      {
        appointment: appointmentId,
        patient: appointment.patient._id,
        doctor: appointment.doctor._id,
        diagnosis,
        medicines,
        notes,
        approvedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    // Update appointment status
    await Appointment.findByIdAndUpdate(appointmentId, { status: 'prescription_ready' });

    // Send email to patient
    if (appointment.patient?.email) {
      sendEmail(
        appointment.patient.email,
        'Your Prescription is Ready – MediConnect',
        `Hi ${appointment.patient.name},\n\nGreat news! Dr. ${appointment.doctor.name} has reviewed your report and your prescription is ready.\n\nPlease log in to MediConnect and visit your dashboard to view and download your prescription.\n\n— MediConnect Team`
      ).catch(console.error);
    }

    res.json({ prescription, message: 'Prescription approved and patient notified.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
