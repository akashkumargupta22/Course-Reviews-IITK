const mongoose = require('mongoose');

const OtpSchema = new mongoose.Schema({
  email: { type: String, required: true, index: true },
  codeHash: { type: String, required: true },
  rollNo: { type: String, required: true },
  purpose: { type: String, default: 'login' },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  consumed: { type: Boolean, default: false },
  ip: String,
  createdAt: { type: Date, default: Date.now },
});

OtpSchema.index({ email: 1, purpose: 1, expiresAt: 1 });

module.exports = mongoose.model('Otp', OtpSchema);