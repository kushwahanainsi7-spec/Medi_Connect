import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  specialization: { type: String, required: true },
  experience: { type: Number, default: 0 },
  fees: { type: Number, required: true, default: 500 },
  qualifications: { type: String, default: '' },
  bio: { type: String, default: '' },
  city: { type: String, default: '' },
  address: { type: String, default: '' },
  coordinates: {
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.2090 },
  },
  availableDays: { type: [String], default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
  availableSlots: {
    type: [String],
    default: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
  },
  rating: { type: Number, default: 4.5 },
  role: { type: String, default: 'doctor' },
}, { timestamps: true });

doctorSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

doctorSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

doctorSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('Doctor', doctorSchema);
