const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { UserPreferences } = require('../models/Misc');
const { protect, signToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, username: email.split('@')[0] });
    await UserPreferences.create({ user: user._id });
    res.status(201).json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, xp: user.xp, level: user.level } });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password' });
    user.lastActiveDate = new Date();
    await user.save();
    res.json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, xp: user.xp, level: user.level } });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    // Always return success so attackers cannot probe for accounts.
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent' });
    const token = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
    // In production, email the link `${FRONTEND_URL}/reset-password/${token}` via SMTP.
    console.log(`Password reset token for ${user.email}: ${token} (dev only — send by email in production)`);
    res.json({ message: 'If that email exists, a reset link has been sent' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/reset-password/:token', async (req, res) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ message: 'Reset token is invalid or has expired' });
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ token: signToken(user._id), message: 'Password reset successful' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/me', protect, (req, res) => res.json(req.user));

router.put('/me', protect, async (req, res) => {
  try {
    const allowed = ['name', 'username', 'bio', 'avatar', 'dateOfBirth', 'timezone'];
    allowed.forEach(k => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
    await req.user.save();
    res.json(req.user);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/me', protect, async (req, res) => {
  // Account management: delete all of the user's data across collections.
  const mongoose = require('mongoose');
  const collections = ['habits', 'habitcompletions', 'studysubjects', 'studysessions', 'goals', 'focussessions', 'achievements', 'notifications', 'productivityreports', 'friends', 'challenges', 'userpreferences'];
  for (const c of collections) {
    if (mongoose.connection.db.collection(c)) {
      await mongoose.connection.db.collection(c).deleteMany({ user: req.user._id });
    }
  }
  await User.findByIdAndDelete(req.user._id);
  res.json({ message: 'Account and all personal data deleted' });
});

module.exports = router;
