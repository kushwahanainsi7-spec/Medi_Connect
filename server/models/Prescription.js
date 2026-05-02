import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  diagnosis: { type: String, required: true },
  medicines: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    duration: { type: String, default: 'As directed' },
    type: { type: String, default: 'Tablet' },
  }],
  notes: { type: String, default: '' },
  approvedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Prescription', prescriptionSchema);
