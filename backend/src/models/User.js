const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, unique: true, sparse: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  avatar: { type: String, default: '' },
  bio: { type: String, default: '' },
  dateOfBirth: Date,
  timezone: { type: String, default: 'Asia/Kolkata' },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  lastActiveDate: Date,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.createPasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  return token;
};

// XP: 100 XP per level, level derived from total XP. Daily XP is capped in the
// achievements controller so the system never rewards unhealthy overwork.
userSchema.methods.addXp = function (amount) {
  const capped = Math.min(amount, 500); // per-action cap
  this.xp += capped;
  this.level = Math.floor(this.xp / 100) + 1;
  return this.xp;
};

module.exports = mongoose.model('User', userSchema);
