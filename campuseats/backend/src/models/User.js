const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, minlength: 6 },
  role: { type: String, enum: ['student', 'vendor', 'admin'], default: 'student' },
  avatar: { type: String, default: '' },
  collegeId: { type: String },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  walletBalance: { type: Number, default: 0 },
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  otp: { type: String },
  otpExpiry: { type: Date },
  refreshToken: { type: String },
  fcmToken: { type: String },
  addresses: [{
    label: String,
    address: String,
    isDefault: Boolean
  }],
  preferences: {
    notifications: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.refreshToken;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
