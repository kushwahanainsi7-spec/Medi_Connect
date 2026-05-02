import express from 'express';
import crypto from 'crypto';
import Appointment from '../models/Appointment.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendEmail } from '../utils/mailer.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

const router = express.Router();

// Detect if real Razorpay keys exist
const isMockMode = () =>
  !process.env.RAZORPAY_KEY_ID ||
  process.env.RAZORPAY_KEY_ID.includes('YOUR_KEY') ||
  process.env.RAZORPAY_KEY_ID === 'rzp_test_placeholder';

// POST /api/payment/order — create order (real or mock)
router.post('/order', authenticateToken, async (req, res) => {
  const { amount } = req.body;

  if (isMockMode()) {
    // ── MOCK MODE: return a fake order instantly ──
    return res.json({
      orderId: `mock_order_${Date.now()}`,
      amount: Math.round(amount * 100),
      currency: 'INR',
      mock: true,
    });
  }

  // ── REAL MODE: call Razorpay ──
  try {
    const Razorpay = (await import('razorpay')).default;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (err) {
    console.error('Razorpay error:', err);
    res.status(500).json({ message: 'Could not create payment order. Check Razorpay keys.' });
  }
});

// POST /api/payment/verify — verify + create appointment (real or mock)
router.post('/verify', authenticateToken, async (req, res) => {
  try {
    const {
      razorpay_order_id, razorpay_payment_id, razorpay_signature,
      doctorId, patientId, date, timeSlot, mock,
    } = req.body;

    // ── REAL MODE: verify HMAC signature ──
    if (!mock && !isMockMode()) {
      const expectedSig = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSig !== razorpay_signature) {
        return res.status(400).json({ message: 'Payment verification failed.' });
      }
    }
    // ── MOCK MODE: skip signature check entirely ──

    const doctor = await Doctor.findById(doctorId);
    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      date: new Date(date),
      timeSlot,
      status: 'confirmed',
      paymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
      razorpayOrderId: razorpay_order_id || `mock_order_${Date.now()}`,
      amount: doctor?.fees || 0,
    });

    // Send confirmation email (non-blocking)
    const patient = await Patient.findById(patientId);
    if (patient?.email) {
      sendEmail(
        patient.email,
        'Appointment Confirmed – MediConnect',
        `Hi ${patient.name},\n\nYour appointment with Dr. ${doctor?.name} on ${new Date(date).toLocaleDateString('en-IN')} at ${timeSlot} is confirmed.\n\nPlease complete the AI chatbot session before your appointment.\n\n— MediConnect Team`
      ).catch(console.error);
    }

    res.json({ appointmentId: appointment._id, message: 'Appointment confirmed!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
