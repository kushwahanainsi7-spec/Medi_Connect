import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  symptomsSummary: { type: String, required: true },
  duration: { type: String, default: '' },
  severity: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' },
  possibleConditions: { type: [String], default: [] },
  urgencyLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  suggestedMedicines: [{
    name: String,
    dosage: String,
    duration: String,
    type: { type: String, default: 'Tablet' },
  }],
  conversationHistory: [{ role: String, text: String }],
}, { timestamps: true });

export default mongoose.model('Report', reportSchema);
