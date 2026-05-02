import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'chatbot_pending', 'report_submitted', 'prescription_ready', 'completed'],
    default: 'confirmed',
  },
  paymentId: { type: String, default: '' },
  razorpayOrderId: { type: String, default: '' },
  amount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Appointment', appointmentSchema);
