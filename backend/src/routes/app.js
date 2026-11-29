const express = require('express');
const { Goal, Friend, Challenge, UserPreferences } = require('../models/Misc');
const User = require('../models/User');
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { StudySession } = require('../models/Study');
const { FocusSession } = require('../models/Misc');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// --- Goals & Vision Board ---
router.get('/goals', async (req, res) => res.json(await Goal.find({ user: req.user._id }).sort({ targetDate: 1 })));
router.post('/goals', async (req, res) => {
  const g = await Goal.create({ ...req.body, user: req.user._id });
  res.status(201).json(g);
});
router.put('/goals/:id', async (req, res) => {
  const g = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
  if (!g) return res.status(404).json({ message: 'Goal not found' });
  res.json(g);
});
router.delete('/goals/:id', async (req, res) => {
  await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ message: 'Goal deleted' });
});
router.post('/goals/:id/milestones', async (req, res) => {
  const g = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!g) return res.status(404).json({ message: 'Goal not found' });
  g.milestones.push({ title: req.body.title });
  g.progress = g.milestones.length ? Math.round((g.milestones.filter(m => m.completed).length / g.milestones.length) * 100) : 0;
  await g.save();
  res.json(g);
});
router.put('/goals/:id/milestones/:mid', async (req, res) => {
  const g = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  const m = g?.milestones.id(req.params.mid);
  if (!m) return res.status(404).json({ message: 'Milestone not found' });
  m.completed = req.body.completed ?? !m.completed;
  m.completedAt = m.completed ? new Date() : undefined;
  g.progress = Math.round((g.milestones.filter(x => x.completed).length / g.milestones.length) * 100);
  if (g.progress === 100) g.status = 'achieved';
  await g.save();
  res.json(g);
});

// --- Friends & Challenges ---
router.get('/friends', async (req, res) => {
  const rows = await Friend.find({ user: req.user._id }).populate('friend', 'name username xp level');
  res.json(rows);
});
router.post('/friends', async (req, res) => {
  const friend = await User.findOne({ email: req.body.email });
  if (!friend) return res.status(404).json({ message: 'No user with that email' });
  if (String(friend._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot add yourself' });
  const row = await Friend.create({ user: req.user._id, friend: friend._id, status: 'pending' });
  res.status(201).json(row);
});
router.put('/friends/:id', async (req, res) => {
  const row = await Friend.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
  res.json(row);
});
router.get('/challenges', async (req, res) => res.json(await Challenge.find({ participants: req.user._id }).populate('participants', 'name xp')));
router.post('/challenges', async (req, res) => {
  const start = new Date(req.body.startDate || Date.now());
  const end = new Date(start); end.setDate(end.getDate() + (req.body.durationDays || 7));
  const c = await Challenge.create({ ...req.body, creator: req.user._id, participants: [req.user._id, ...(req.body.participantIds || [])], startDate: start, endDate: end });
  res.status(201).json(c);
});
router.get('/leaderboard', async (req, res) => {
  // Only users who opted in to leaderboards appear.
  const prefs = await UserPreferences.find({ 'privacy.showOnLeaderboards': true }).populate('user', 'name xp level');
  const rows = prefs.map(p => ({ name: p.user?.name, xp: p.user?.xp || 0, level: p.user?.level || 1 })).sort((a, b) => b.xp - a.xp);
  res.json(rows);
});

// --- Preferences (theme, dashboard layout, privacy, reminders) ---
router.get('/preferences', async (req, res) => {
  let p = await UserPreferences.findOne({ user: req.user._id });
  if (!p) p = await UserPreferences.create({ user: req.user._id });
  res.json(p);
});
router.put('/preferences', async (req, res) => {
  const p = await UserPreferences.findOneAndUpdate({ user: req.user._id }, req.body, { new: true, upsert: true });
  res.json(p);
});

// --- Export all personal data (JSON) ---
router.get('/export', async (req, res) => {
  const uid = req.user._id;
  res.json({
    exportedAt: new Date().toISOString(),
    user: req.user,
    habits: await Habit.find({ user: uid }),
    completions: await HabitCompletion.find({ user: uid }),
    studySessions: await StudySession.find({ user: uid }),
    focusSessions: await FocusSession.find({ user: uid }),
    goals: await Goal.find({ user: uid }),
  });
});

module.exports = router;
