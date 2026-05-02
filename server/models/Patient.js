import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  age: { type: Number },
  gender: { type: String, enum: ['male', 'female', 'other', ''] },
  role: { type: String, default: 'patient' },
}, { timestamps: true });

patientSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

patientSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

patientSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('Patient', patientSchema);
